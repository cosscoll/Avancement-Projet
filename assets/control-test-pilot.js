(()=>{'use strict';const root=document.querySelector('[data-control-pilot]');if(!root)return;
// The guide is a first-class offline PWA entry, including when visited before the dashboard.
if(typeof navigator!=='undefined' && 'serviceWorker' in navigator &&
  (location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
 navigator.serviceWorker.register('./service-worker.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});
}
const checks=Array.from(root.querySelectorAll('[data-pilot-check]'));
const missions=checks.map(c=>c.dataset.pilotCheck);
const guideVersion=/^\d{1,5}$/.test(root.dataset?.pilotRelease||'')?root.dataset.pilotRelease:null;
const allowedDevices=new Set(['ordinateur','android','iphone','tablette','autre','non_precise']);
function normalizeReport(report){
 if(!report||typeof report!=='object'||Array.isArray(report)||report.format!=='control-test-pilot-v1'||typeof report.date!=='string'||!Number.isFinite(Date.parse(report.date))||!Array.isArray(report.steps)||report.steps.length!==missions.length)throw Error('Rapport incompatible');
 const version=report.guide_version===undefined||report.guide_version===null?'non précisée':String(report.guide_version);
 if(version!=='non précisée'&&!/^\d{1,5}$/.test(version))throw Error('Version invalide');
 const byMission=new Map();
 for(const step of report.steps){
  if(!step||!missions.includes(step.mission)||byMission.has(step.mission)||typeof step.terminee!=='boolean')throw Error('Mission invalide');
  const status=step.statut===undefined?(step.terminee?'success':'not_attempted'):step.statut;
  if(!['success','blocked','not_attempted'].includes(status)||step.terminee!==(status==='success'))throw Error('Résultat incohérent');
  byMission.set(step.mission,status);
 }
 const device=allowedDevices.has(report.device)?report.device:'non_precise';
 const ease=Number.isInteger(report.ease)&&report.ease>=1&&report.ease<=5?report.ease:null;
 return {date:new Date(report.date).toISOString(),version,device,ease,steps:missions.map(mission=>({mission,statut:byMission.get(mission)}))};
}
function prepareReports(reports){
 const seen=new Set(),valid=[];let duplicates=0,invalid=0;
 for(const raw of reports){
  let report;try{report=normalizeReport(raw)}catch{invalid++;continue}
  const key=JSON.stringify(report);if(seen.has(key)){duplicates++;continue}seen.add(key);valid.push(report);
 }
 return {valid,duplicates,invalid};
}
function summarizePrepared(data,filters={}){
 const rows=missions.map(mission=>({mission,success:0,blocked:0,not_attempted:0,attempted:0,blockedRate:null}));
 const versions=new Map(),devices=new Map();let ratings=0,ratingSum=0,reports=0;
 for(const report of data.valid){
  versions.set(report.version,(versions.get(report.version)||0)+1);
  devices.set(report.device,(devices.get(report.device)||0)+1);
  if((filters.version&&report.version!==filters.version)||(filters.device&&report.device!==filters.device))continue;
  reports++;
  if(report.ease!==null){ratings++;ratingSum+=report.ease}
  report.steps.forEach((step,i)=>rows[i][step.statut]++);
 }
 for(const row of rows){row.attempted=row.success+row.blocked;row.blockedRate=row.attempted?row.blocked/row.attempted:null}
 rows.sort((a,b)=>b.blocked-a.blocked||((b.blockedRate??-1)-(a.blockedRate??-1)));
 return {reports,totalReports:data.valid.length,duplicates:data.duplicates,invalid:data.invalid,ratings,meanEase:ratings?ratingSum/ratings:null,versions:[...versions],devices:[...devices],rows};
}
function summarize(reports,filters={}){return summarizePrepared(prepareReports(reports),filters)}
const progress=root.querySelector('#pilot-progress');
const blockedFor=item=>root.querySelector('[data-pilot-blocked="'+item.dataset.pilotCheck+'"]');
const outcome=item=>item.checked?'success':blockedFor(item)?.checked?'blocked':'not_attempted';
const update=()=>{const states=checks.map(outcome),success=states.filter(x=>x==='success').length,blocked=states.filter(x=>x==='blocked').length;
 progress.textContent=success+' / '+checks.length;
 const summary=root.querySelector('#pilot-outcomes');if(summary)summary.textContent=blocked+' bloquée(s) · '+(checks.length-success-blocked)+' non essayée(s)';
};
checks.forEach(item=>item.addEventListener('change',update));
root.querySelectorAll('.pilot-outcome input:not([data-pilot-check])').forEach(item=>item.addEventListener('change',update));
update();
const field=id=>(root.querySelector('#'+id)?.value||'').trim();
function collect(){
 const rating=root.querySelector('input[name="pilot-rating"]:checked')?.value||null;
 return {format:'control-test-pilot-v1',date:new Date().toISOString(),guide_version:guideVersion,device:field('pilot-device')||'non_precise',
  ease:rating?Number(rating):null,
  steps:checks.map(c=>({mission:c.dataset.pilotCheck,terminee:c.checked,statut:outcome(c)})),
  answers:{difficultes:field('pilot-confusing'),blocages:field('pilot-bug'),fonction_utile:field('pilot-useful')},
  information:'Rapport de formulaire uniquement, aucune donnee CONTROL ni historique IA inclus.'};
}
root.querySelector('#pilot-download').addEventListener('click',()=>{
 const report=collect(),contents=JSON.stringify(report,null,2);
 const object=URL.createObjectURL(new Blob([contents],{type:'application/json;charset=utf-8'}));
 const link=document.createElement('a');link.href=object;link.download='control-retour-test-'+new Date().toISOString().slice(0,10)+'.json';
 document.body.appendChild(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(object),1500);
 root.querySelector('#pilot-status').textContent='Compte rendu téléchargé. Transmettez ce fichier à la personne qui organise le test. Aucune donnée n’a été envoyée automatiquement.';
});
const reviewFiles=root.querySelector('#pilot-review-files');
if(reviewFiles){
 const status=root.querySelector('#pilot-review-status'),result=root.querySelector('#pilot-review-result'),rows=root.querySelector('#pilot-review-rows');
 const versionSelect=root.querySelector('#pilot-review-version'),deviceSelect=root.querySelector('#pilot-review-device');
 const deviceLabels={ordinateur:'Ordinateur',android:'Android',iphone:'iPhone',tablette:'Tablette',autre:'Autre',non_precise:'Non précisé'};
 let generation=0,dataset=null;
 function options(select,values,label,display){
  select.replaceChildren();
  const add=(value,text)=>{const option=document.createElement('option');option.value=value;option.textContent=text;select.append(option)};
  add('',label);for(const [value,n] of values)add(value,display(value)+' ('+n+')');
 }
 const clear=()=>{generation++;dataset=null;result.hidden=true;rows.replaceChildren();root.querySelector('#pilot-review-totals').textContent='';root.querySelector('#pilot-review-versions').textContent='';options(versionSelect,[],'Toutes les versions',String);options(deviceSelect,[],'Tous les appareils',String)};
 function render(){
  if(!dataset)return;
  const summary=summarizePrepared(dataset,{version:versionSelect.value,device:deviceSelect.value});
  rows.replaceChildren();
  const totals=root.querySelector('#pilot-review-totals');
  const attempted=summary.rows.reduce((n,x)=>n+x.attempted,0),blocked=summary.rows.reduce((n,x)=>n+x.blocked,0);
  totals.textContent=summary.reports+' / '+summary.totalReports+' rapport(s) dans cette sélection · '+attempted+' essai(s) déclarés · '+blocked+' blocage(s) · Facilité : '+(summary.meanEase===null?'non renseignée':summary.meanEase.toFixed(1)+' / 5 ('+summary.ratings+' avis)');
  root.querySelector('#pilot-review-versions').textContent=summary.reports?'Version du guide et appareil déclarés, sans preuve de version applicative.':'Aucun rapport ne correspond aux filtres. Modifiez la sélection.';
  if(summary.reports){
   const labels=new Map(checks.map(c=>[c.dataset.pilotCheck,c.closest('.pilot-task')?.querySelector('h3')?.textContent||c.dataset.pilotCheck]));
   for(const row of summary.rows){
    const tr=document.createElement('tr');
    for(const [i,value] of [labels.get(row.mission),row.success,row.blocked,row.not_attempted,row.blockedRate===null?'Non testé':Math.round(row.blockedRate*100)+' %'].entries()){
     const cell=document.createElement(i===0?'th':'td');if(i===0)cell.scope='row';cell.textContent=String(value);tr.append(cell);
    }
    rows.append(tr);
   }
  }
  result.hidden=false;
 }
 versionSelect.addEventListener('change',render);deviceSelect.addEventListener('change',render);
 root.querySelector('#pilot-review-clear').addEventListener('click',()=>{clear();reviewFiles.value='';status.textContent='Synthèse effacée. Aucun rapport chargé.'});
 reviewFiles.addEventListener('change',async()=>{
  clear();const run=generation,files=Array.from(reviewFiles.files||[]);
  if(!files.length){status.textContent='Aucun rapport chargé.';return}
  if(files.length>50){status.textContent='Sélection limitée à 50 rapports. Réduisez le nombre de fichiers.';return}
  status.textContent='Analyse locale des fichiers…';const reports=[];let rejected=0;
  for(const file of files){
   if(run!==generation)return;
   if(!file.size||file.size>128000){rejected++;continue}
   try{reports.push(JSON.parse(await file.text()))}catch{rejected++}
  }
  if(run!==generation)return;
  dataset=prepareReports(reports);
  const summary=summarizePrepared(dataset);
  status.textContent=summary.reports+' rapport(s) retenu(s) · '+(summary.invalid+rejected)+' fichier(s) rejeté(s) · '+summary.duplicates+' doublon(s) de résultats ignoré(s).';
  if(!summary.reports){dataset=null;return}
  options(versionSelect,summary.versions,'Toutes les versions',String);
  options(deviceSelect,summary.devices,'Tous les appareils',value=>deviceLabels[value]||'Non précisé');
  render();
 });
}
window.CONTROL_PILOT_REPORT=Object.freeze({collect,summarize});
})();