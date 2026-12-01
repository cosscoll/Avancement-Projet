(()=>{'use strict';const root=document.querySelector('[data-control-pilot]');if(!root)return;
// The guide is a first-class offline PWA entry, including when visited before the dashboard.
if(typeof navigator!=='undefined' && 'serviceWorker' in navigator &&
  (location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
 navigator.serviceWorker.register('./service-worker.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});
}
const checks=Array.from(root.querySelectorAll('[data-pilot-check]'));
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
 return {format:'control-test-pilot-v1',date:new Date().toISOString(),device:field('pilot-device')||'non_precise',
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
window.CONTROL_PILOT_REPORT=Object.freeze({collect});
})();