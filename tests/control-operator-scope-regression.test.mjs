import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const frame={window:{}};
vm.runInNewContext(readFileSync('assets/control-operator-core.js','utf8'),frame);
const interpret=frame.window.CONTROL_OPERATOR_CORE.interpret;
const data={projects:[{id:'a',name:'Projet Alpha'},{id:'b',name:'Projet Beta'}],actions:[{id:'one',project:'a',title:'Confidentiel Alpha',status:'todo'},{id:'two',project:'b',title:'Confidentiel Beta',status:'todo'}],missions:[],events:[],meetings:[]};
test('unknown project scope cannot fall back to all projects',()=>{
 const result=interpret('Mes tâches',data,'deleted');
 assert.doesNotMatch(result.text,/Confidentiel/);
});
test('a request naming a different project cannot create a task in selected project',()=>{
 const result=interpret('Crée une tâche audit pour Projet Beta',data,'a');
 assert.notEqual(result.kind,'draft');
});
test('ambiguous project names require disambiguation before a write',()=>{
 const result=interpret('Crée une tâche audit pour Projet Alpha et Projet Beta',data,'general');
 assert.notEqual(result.kind,'draft');
});

 test('named project calendar and unmatched event suggestions cannot expose another project',()=>{
 const fixture={...data,events:[{id:'e1',project:'a',title:'Agenda Alpha privé',date:'2035-01-02T10:00'},{id:'e2',project:'b',title:'Secret événement Beta',date:'2035-01-02T12:00'}],meetings:[{id:'m1',projectId:'b',title:'Secret visio Beta',startsAt:'2035-01-03T10:00'}]};
 const answer=interpret('Agenda du Projet Alpha',fixture);assert.match(answer.text,/Agenda Alpha privé/);assert.doesNotMatch(answer.text,/Secret/);
 const missing=interpret('Supprime le rendez-vous inexistant pour Projet Alpha',fixture);assert.equal(missing.kind,'help');assert.match(missing.text,/Agenda Alpha privé/);assert.doesNotMatch(missing.text,/Secret/);
 });
 test('cancelled tasks are excluded and overdue and priority queries actually filter or order',()=>{
 const fixture={...data,actions:[{id:'1',project:'a',title:'Normal à venir',status:'todo',priority:'Normale',due:'2099-01-01'},{id:'2',project:'a',title:'Critique en retard',status:'doing',priority:'Critique',due:'2020-01-01'},{id:'3',project:'a',title:'Annulée privée',status:'cancelled',due:'2020-01-01'}]};
 const overdue=interpret('Mes tâches en retard',fixture);assert.match(overdue.text,/Critique en retard/);assert.doesNotMatch(overdue.text,/Normal à venir|Annulée privée/);
 const priority=interpret('Mes priorités',fixture);assert.ok(priority.text.indexOf('Critique en retard')<priority.text.indexOf('Normal à venir'));assert.doesNotMatch(priority.text,/Annulée privée/);
 assert.notEqual(interpret('Termine la tâche Annulée privée',fixture).kind,'draft');
 });

test('Assistant uses deadline before declared priority and does not print an impossible date',()=>{
 const today=new Date(),date=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
 const fixture={...data,actions:[{id:'1',project:'a',title:'A critique futur',status:'todo',priority:'Critique',due:'2099-12-01'},{id:'2',project:'a',title:'B normal retard',status:'doing',priority:'Normale',due:'2020-01-01'},{id:'3',project:'a',title:'C normal jour',status:'blocked',priority:'Normale',due:date},{id:'4',project:'a',title:'D date invalide',status:'todo',priority:'Normale',due:'2026-02-30'}]};
 const answer=interpret('Mes priorités',fixture);assert.ok(answer.text.indexOf('B normal retard')<answer.text.indexOf('C normal jour'));assert.ok(answer.text.indexOf('C normal jour')<answer.text.indexOf('A critique futur'));assert.doesNotMatch(answer.text,/2026-02-30/);
});

test('manager scope recognizes punctuation, refuses ambiguity and never widens an invalid selection',()=>{
 const core=frame.window.CONTROL_OPERATOR_CORE;
 const projects=[{id:'ucp',name:'Un Coup de Pouce',short:'UCP'},{id:'other',name:'Projet secret'}];
 assert.equal(core.managerScope('Où en est UCP ?',projects).scope,'ucp');
 assert.equal(core.managerScope('UCP, et Projet secret ?',projects).ok,false);
 assert.equal(core.managerScope('UCP ?',projects,'other').ok,false);
 assert.equal(core.managerScope('',projects,'missing').ok,false);
 const messages=[{project:'ucp',role:'assistant',text:'UCP'},{project:'other',role:'assistant',text:'secret'},{project:'',role:'assistant',text:'general'}];
 assert.deepEqual(Array.from(core.managerHistory(messages,'ucp'),m=>m.text),['UCP']);
 assert.deepEqual(Array.from(core.managerHistory(messages,''),m=>m.text),['general']);
});
test('manager local priorities include mission review, genuine blockers and exact safe destinations',()=>{
 const core=frame.window.CONTROL_OPERATOR_CORE;
 const fixture={...data,actions:[{id:'late',project:'a',title:'Retard',status:'todo',due:'2026-11-29'},{id:'critical',project:'a',title:'Critique',status:'todo',priority:'Critique'},{id:'block',project:'a',title:'Réel blocage',status:'blocked'},{id:'closed',project:'a',title:'Annulé',status:'cancelled'},{id:'secret',project:'b',title:'SECRET',status:'blocked'}],missions:[{id:'r',project:'a',title:'Livrable',status:'review'},{id:'err',project:'a',title:'Mission échouée',status:'error'}]};
 const p=core.managerRead('Mes priorités',fixture,'a',new Date(2026,11,1));
 assert.equal(p.kind,'read');assert.ok(p.text.indexOf('Retard')<p.text.indexOf('Critique'));assert.ok(p.text.indexOf('Critique')<p.text.indexOf('Livrable'));assert.doesNotMatch(p.text,/SECRET|Annulé/);assert.ok(p.links.some(x=>x.href==='#/control/missions?mission=r'));
 const b=core.managerRead('Mes blocages',fixture,'a');assert.match(b.text,/Réel blocage/);assert.match(b.text,/Mission échouée/);assert.doesNotMatch(b.text,/SECRET|• Critique/);assert.ok(b.links.some(x=>x.href==='#/control/inbox?task=block&project=a'));
 const duplicate={...fixture,actions:[...fixture.actions,{id:'block',project:'b',title:'Ambigu',status:'todo'}]};
 assert.ok(!core.managerRead('Mes blocages',duplicate,'a').links.some(x=>x.href.includes('task=block')));
});

test('manager differentiates failed, active and review missions, filters providers and refuses mutations',()=>{
 const core=frame.window.CONTROL_OPERATOR_CORE;
 const fixture={...data,missions:[{id:'m1',project:'a',title:'Failed Claude',provider:'Claude',status:'error'},{id:'m2',project:'a',title:'Review Claude',provider:'Claude',status:'review'},{id:'m3',project:'a',title:'Active Gemini',provider:'Gemini',status:'doing'},{id:'m4',project:'b',title:'SECRET',provider:'Claude',status:'review'}]};
 const blocked=core.managerRead('Mes blocages',fixture,'a');assert.match(blocked.text,/Failed Claude.*Échec signalé/);assert.doesNotMatch(blocked.text,/Résultat à vérifier/);
 const review=core.managerRead('Mes missions à vérifier Claude',fixture,'a');assert.match(review.text,/Review Claude/);assert.doesNotMatch(review.text,/Failed Claude|Active Gemini|SECRET/);
 const active=core.managerRead('Qui travaille sur les missions ?',fixture,'a');assert.match(active.text,/Active Gemini/);assert.doesNotMatch(active.text,/Failed Claude|Review Claude|SECRET/);
 for(const q of ['Crée une tâche','Supprime une mission','Lance Claude','Synchronise les projets'])assert.equal(core.managerRead(q,fixture,'a').kind,'refused');
});

test('manager prioritizes failed missions and missing proof without revealing result or evidence text',()=>{
 const core=frame.window.CONTROL_OPERATOR_CORE;
 const fixture={...data,actions:[],missions:[
 {id:'failed',project:'a',title:'Incident local',status:'error',provider:'Claude',result:'SECRET-INCIDENT',missionHistory:{entries:[{status:'error',result:'SECRET-PAST',proof:''}],omitted:0}},
 {id:'review',project:'a',title:'Livrable à vérifier',status:'review',result:'SECRET-RESULT'},
 {id:'done',project:'a',title:'Livrable sans preuve',status:'done',result:'OK'},
 {id:'approved',project:'a',title:'Plan validé',status:'done',planId:'p',result:'OK',evidence:'SECRET-PROOF',evidenceApproved:true},
 {id:'other',project:'b',title:'SECRET-OTHER',status:'error'}]};
 const p=core.managerRead('Mes priorités',fixture,'a');assert.ok(p.text.indexOf('Incident local')<p.text.indexOf('Livrable à vérifier'));assert.match(p.text,/Livrable sans preuve/);assert.doesNotMatch(p.text,/SECRET|Plan validé/);
 const proof=core.managerRead('Mes preuves manquantes',fixture,'a');assert.match(proof.text,/Livrable sans preuve/);assert.match(proof.text,/Livrable à vérifier/);assert.doesNotMatch(proof.text,/SECRET|Plan validé|Incident local/);assert.ok(proof.links.some(l=>l.href==='#/control/missions?mission=done'));
 const incident=core.managerRead('Mes incidents de missions',fixture,'a');assert.match(incident.text,/Incident local/);assert.match(incident.text,/1 état\(s\) en échec/);assert.doesNotMatch(incident.text,/SECRET/);
 assert.match(core.managerRead('Missions en échec',fixture,'a').text,/Incident local/);
});
test('manager distinguishes historical failed states, malformed history and missing plan approval',()=>{
 const core=frame.window.CONTROL_OPERATOR_CORE;
 const fixture={...data,actions:[],missions:[
 {id:'resolved',project:'a',title:'Incident résolu',status:'done',result:'ok',proofUrl:'https://example.org/private',missionHistory:{entries:[{status:'error',result:'PRIVATE',proof:''},{status:'done',result:'ok',proof:'PRIVATE'}],omitted:3}},
 {id:'malformed',project:'a',title:'Historique illisible',status:'todo',missionHistory:{entries:[null],omitted:0}},
 {id:'plan',project:'a',title:'Approbation absente',status:'done',planId:'p',result:'ok',evidence:'PRIVATE',evidenceApproved:false}]};
 const answer=core.managerRead('Mes incidents',fixture,'a');assert.match(answer.text,/Incident résolu/);assert.match(answer.text,/Historique illisible/);assert.match(answer.text,/3 état\(s\) ancien\(s\)/);assert.doesNotMatch(answer.text,/PRIVATE|example.org/);
 const proofs=core.managerRead('Mes preuves manquantes',fixture,'a');assert.match(proofs.text,/Approbation absente/);assert.doesNotMatch(proofs.text,/Incident résolu|PRIVATE/);
 assert.equal(core.managerRead('Mes preuves manquantes',fixture,'missing').ok,false);
 assert.equal(core.managerRead('Supprime une preuve',fixture,'a').ok,false);
});
