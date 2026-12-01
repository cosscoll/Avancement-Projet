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
// Time targets from the specification. Local task creation is a proxy, not Cloud assignment.
const measures=Object.freeze([
 {id:'project',label:'Créer un projet',limit:120,requires:['create-project']},
 {id:'task',label:'Créer et retrouver une tâche locale',limit:45,requires:['create-task']},
 {id:'search',label:'Retrouver une information',limit:30,requires:['search-task']},
 {id:'first_value',label:'Premier résultat utile (projet et tâche)',limit:300,requires:['create-project','create-task']},
 {id:'priorities',label:'Repérer trois priorités préparées',limit:15,requires:[]}
]);
function normalizeMeasures(values,steps,priorityObserved){
 if(values===undefined)return {};
 if(!values||typeof values!=='object'||Array.isArray(values)||Object.keys(values).some(k=>!measures.some(m=>m.id===k)))throw Error('Mesures incompatibles');
 const out={};
 for(const m of measures){
  if(!Object.hasOwn(values,m.id))continue;
  const n=values[m.id];
  if(!Number.isInteger(n)||n<1||n>3600||!m.requires.every(id=>steps.some(s=>s.mission===id&&s.statut==='success'))||(m.id==='priorities'&&!priorityObserved))throw Error('Durée ou résultat incompatible');
  out[m.id]=n;
 }
 return out;
}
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
 const steps=missions.map(mission=>({mission,statut:byMission.get(mission)}));
 const priorityObserved=report.priority_observed===true;
 if(report.priority_observed!==undefined&&typeof report.priority_observed!=='boolean')throw Error('Observation des priorités invalide');
 const measurements=normalizeMeasures(report.measurements,steps,priorityObserved);
 return {date:new Date(report.date).toISOString(),version,device,ease,steps,measurements,priorityObserved};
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
 const versions=new Map(),devices=new Map(),samples=new Map(measures.map(m=>[m.id,[]]));let ratings=0,ratingSum=0,reports=0,attemptedReports=0,fullReports=0;
 for(const report of data.valid){
  versions.set(report.version,(versions.get(report.version)||0)+1);
  devices.set(report.device,(devices.get(report.device)||0)+1);
  if((filters.version&&report.version!==filters.version)||(filters.device&&report.device!==filters.device))continue;
  reports++;
  if(report.ease!==null){ratings++;ratingSum+=report.ease}
  report.steps.forEach((step,i)=>rows[i][step.statut]++);
  if(report.steps.some(s=>s.statut!=='not_attempted'))attemptedReports++;
  if(report.steps.every(s=>s.statut!=='not_attempted'))fullReports++;
  for(const m of measures)if(Object.hasOwn(report.measurements,m.id))samples.get(m.id).push(report.measurements[m.id]);
 }
 for(const row of rows){row.attempted=row.success+row.blocked;row.blockedRate=row.attempted?row.blocked/row.attempted:null}
 rows.sort((a,b)=>b.blocked-a.blocked||((b.blockedRate??-1)-(a.blockedRate??-1)));
 const timings=measures.map(({id,label,limit})=>{
  const values=samples.get(id).sort((a,b)=>a-b),n=values.length;
  return {id,label,limit,samples:n,withinTarget:values.filter(v=>v<limit).length,median:n?(values[Math.floor((n-1)/2)]+values[Math.floor(n/2)])/2:null};
 });
 return {reports,totalReports:data.valid.length,duplicates:data.duplicates,invalid:data.invalid,ratings,meanEase:ratings?ratingSum/ratings:null,versions:[...versions],devices:[...devices],rows,timings,attemptedReports,fullReports,coveredMissions:rows.filter(r=>r.attempted>0).length};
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
 const steps=checks.map(c=>({mission:c.dataset.pilotCheck,terminee:c.checked,statut:outcome(c)}));
 const priorityObserved=root.querySelector('#pilot-priority-observed')?.checked===true;
 const timings={};
 for(const m of measures){
  const node=root.querySelector('#pilot-time-'+m.id),value=String(node?.value||'').trim();
  if(node?.validity?.badInput||value&&!/^\d{1,4}$/.test(value))throw Error('Durée invalide : '+m.label+'. Indiquez des secondes entières ou laissez vide.');
  if(value)timings[m.id]=Number(value);
 }
 let measurements;
 try{measurements=normalizeMeasures(timings,steps,priorityObserved)}catch{throw Error('Les durées doivent être comprises entre 1 et 3600 secondes et correspondre à un exercice réussi. Vérifiez vos réponses ou effacez la durée.')}
 const rating=root.querySelector('input[name="pilot-rating"]:checked')?.value||null;
 return {format:'control-test-pilot-v1',date:new Date().toISOString(),guide_version:guideVersion,device:field('pilot-device')||'non_precise',
  ease:rating?Number(rating):null,
  steps,measurements,priority_observed:priorityObserved,
  answers:{difficultes:field('pilot-confusing'),blocages:field('pilot-bug'),fonction_utile:field('pilot-useful')},
  information:'Rapport de formulaire uniquement, aucune donnee CONTROL ni historique IA inclus.'};
}
function downloadJson(value,filename){
 const contents=JSON.stringify(value,null,2);
 const object=URL.createObjectURL(new Blob([contents],{type:'application/json;charset=utf-8'}));
 const link=document.createElement('a');link.href=object;link.download=filename;
 document.body.appendChild(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(object),1500);
}
root.querySelector('#pilot-download').addEventListener('click',()=>{
 let report;try{report=collect()}catch(e){root.querySelector('#pilot-status').textContent=e.message;return}
 downloadJson(report,'control-retour-test-'+new Date().toISOString().slice(0,10)+'.json');
 root.querySelector('#pilot-status').textContent='Compte rendu téléchargé. Transmettez ce fichier à la personne qui organise le test. Aucune donnée n’a été envoyée automatiquement.';
});
const reviewFiles=root.querySelector('#pilot-review-files');
if(reviewFiles){
 const status=root.querySelector('#pilot-review-status'),result=root.querySelector('#pilot-review-result'),rows=root.querySelector('#pilot-review-rows');
 const versionSelect=root.querySelector('#pilot-review-version'),deviceSelect=root.querySelector('#pilot-review-device');
 const deviceLabels={ordinateur:'Ordinateur',android:'Android',iphone:'iPhone',tablette:'Tablette',autre:'Autre',non_precise:'Non précisé'};
 let generation=0,dataset=null,rejectedFiles=0;
 const timingRows=root.querySelector('#pilot-timing-rows'),coverage=root.querySelector('#pilot-review-coverage'),exportButton=root.querySelector('#pilot-summary-download');
 function options(select,values,label,display){
  select.replaceChildren();
  const add=(value,text)=>{const option=document.createElement('option');option.value=value;option.textContent=text;select.append(option)};
  add('',label);for(const [value,n] of values)add(value,display(value)+' ('+n+')');
 }
 const clear=()=>{generation++;dataset=null;rejectedFiles=0;result.hidden=true;rows.replaceChildren();timingRows.replaceChildren();coverage.textContent='';exportButton.disabled=true;root.querySelector('#pilot-review-totals').textContent='';root.querySelector('#pilot-review-versions').textContent='';options(versionSelect,[],'Toutes les versions',String);options(deviceSelect,[],'Tous les appareils',String)};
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
  coverage.textContent=summary.attemptedReports+' rapport(s) avec au moins un essai · '+summary.fullReports+' avec les dix missions essayées · '+summary.coveredMissions+' / '+missions.length+' missions couvertes. Le nombre de participants uniques et les appareils physiques ne sont pas vérifiés.';
  timingRows.replaceChildren();
  for(const t of summary.timings){
   const tr=document.createElement('tr');
   for(const [i,value] of [t.label,'< '+t.limit+' s',t.samples,t.samples?t.median+' s':'Non mesuré',t.samples?t.withinTarget+' / '+t.samples:'Non mesuré'].entries()){
    const cell=document.createElement(i===0?'th':'td');if(i===0)cell.scope='row';cell.textContent=String(value);tr.append(cell);
   }
   timingRows.append(tr);
  }
  exportButton.disabled=!summary.reports;
  result.hidden=false;
 }
 exportButton.addEventListener('click',()=>{
  if(!dataset)return;
  const filters={version:versionSelect.value||null,device:deviceSelect.value||null};
  const summary=summarizePrepared(dataset,filters);
  if(!summary.reports)return;
  // Only aggregated counts and statistics; no individual reports, IDs, dates or comments.
  downloadJson({format:'control-pilot-summary-v1',filters,summary,rejectedFiles,scope:'Rapports déclaratifs; ne certifie ni la V1, ni les appareils physiques, ni les comptes Cloud.'},'control-synthese-recette-'+new Date().toISOString().slice(0,10)+'.json');
 });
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
  dataset=prepareReports(reports);rejectedFiles=rejected;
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