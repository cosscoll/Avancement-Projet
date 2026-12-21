import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../assets/command-center.js',import.meta.url),'utf8');
const [state,report,controls]=new Function(src.slice(src.indexOf('function missionPlanState('),src.indexOf('function missionStepAllowed('))+';return [missionPlanState,missionPlanReport,missionPlanControls]')();
const fixture=()=>[4,3,2,1].map(n=>({planId:'p',project:'a',id:String(n),planStep:n,title:'Phase '+n,provider:'IA',status:'done',result:'Texte '+n,evidence:'Pièce '+n,evidenceApproved:true,instruction:'privé'}));
test('Bilan ordonné, sans consignes ni mission extérieure',()=>{
 const rows=fixture(),before=JSON.stringify(rows);
 const plan=state([...rows,{planId:'q',result:'privé'}],'p');
 const body=report(plan,'Essai');
 assert.match(body,/4 \/ 4 étapes validées[\s\S]*Texte 1[\s\S]*Pièce 4/);
 assert.doesNotMatch(body,/privé/);
 assert.doesNotMatch(controls(plan,0,rows),/data-plan-next/);
 assert.equal(JSON.stringify(rows),before);
});
test('Échec et preuve non confirmée interrompent la validation',()=>{
 const rows=fixture();rows[2].status='error';
 assert.match(report(state(rows,'p'),'A'),/Examiner le blocage · étape 2[\s\S]*Blocage\nTexte 2[\s\S]*En attente/);
 rows[2].status='done';rows[2].evidenceApproved=false;
 assert.match(report(state(rows,'p'),'A'),/1 \/ 4 étapes validées[\s\S]*Validation incomplète/);
});
test('Aucun export ou raccourci ambigu',()=>{
 const rows=fixture();
 assert.equal(controls(state(rows,'p'),0,[...rows,{id:'1'}]),'');
 rows[1].project='b';
 for(const list of [rows,rows.slice(1)]){const p=state(list,'p');assert.equal(report(p,'A'),'');assert.equal(controls(p,0,list),'')}
});
