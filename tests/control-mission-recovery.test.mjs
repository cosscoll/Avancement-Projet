import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync('assets/command-center.js','utf8');
const a=src.indexOf('function missionPlanState('),b=src.indexOf('function missionHandoffCandidates(',a);
assert.ok(a>=0&&b>a);
const {missionPlanState,missionStepAllowed,missionUpdateError}=new Function(src.slice(a,b)+';return {missionPlanState,missionStepAllowed,missionUpdateError}')();
const rows=()=>[1,2,3,4].map(i=>({id:'m'+i,project:'p',planId:'plan',planStep:i,status:'todo',result:'',evidence:'',evidenceApproved:false}));
test('failed mission needs a reason and cannot directly be marked completed',()=>{
 const m={id:'independent',status:'todo'};
 assert.match(missionUpdateError(m,[m],'error',' ','',false),/cause/);
 assert.equal(missionUpdateError(m,[m],'error','Accès indisponible','',false),'');
 m.status='error';
 assert.match(missionUpdateError(m,[m],'done','Résultat','preuve',true),/vérifier/);
 for(const status of ['todo','doing','review'])assert.equal(missionUpdateError(m,[m],status,'Accès indisponible','',false),'');
 assert.match(missionUpdateError(m,[m],'unknown','x','',false),/invalide/);
});
test('failed plan step blocks following steps until manual review and evidence validation',()=>{
 const missions=rows(),m=missions[0];
 assert.equal(missionUpdateError(m,missions,'error','Test en échec','',false),'');
 Object.assign(m,{status:'error',result:'Test en échec'});
 assert.equal(missionPlanState(missions,'plan').verified,0);
 assert.equal(missionStepAllowed(missions[1],missions),false);
 assert.match(missionUpdateError(missions[1],missions,'doing','x','',false),/précédentes/);
 assert.match(missionUpdateError(m,missions,'done','corrigé','test',true),/vérifier/);
 assert.equal(missionUpdateError(m,missions,'review','corrigé','test',false),'');
 m.status='review';
 assert.match(missionUpdateError(m,missions,'done','corrigé','test',false),/preuve/);
 assert.equal(missionUpdateError(m,missions,'done','corrigé','test',true),'');
 Object.assign(m,{status:'done',result:'corrigé',evidence:'test',evidenceApproved:true});
 assert.equal(missionStepAllowed(missions[1],missions),true);
 missions[1].status='doing';
 assert.match(missionUpdateError(m,missions,'error','régression','',false),/suivante/);
});
test('both local mission interfaces use the same validation',()=>{
 assert.match(src,/missionUpdateError\(orig,db\.missions,patch\.status/);
 assert.match(src,/missionUpdateError\(m,db\.missions,status,result,evidence,approved\)/);
 assert.match(src,/mission-recovery-note/);
});
