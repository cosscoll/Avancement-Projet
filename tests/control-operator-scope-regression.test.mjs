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
