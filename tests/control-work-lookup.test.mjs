import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const w={};new Function('window',readFileSync(new URL('../assets/control-operator-core.js',import.meta.url),'utf8'))(w);
const a={id:'a&1',project:'atlas',title:'Vérifier le devis',status:'done'};
const data={projects:[{id:'atlas',name:'Atlas'},{id:'nova',name:'Nova'}],actions:[a,{...a,id:'b',project:'nova',title:'Devis privé Nova'}],missions:[{...a,provider:'Claude',instruction:'secret'}]};
const ask=(s,d=data,scope='general')=>w.CONTROL_OPERATOR_CORE.interpret(s,d,scope);
test('tâche terminée avec accents, mots inversés et projet',()=>{
 const r=ask('Retrouve la tâche devis verifier pour Atlas.');
 assert.equal(r.kind,'read');assert.match(r.text,/Terminée/);assert.doesNotMatch(r.text,/Nova/);
 assert.equal(r.links[0].href,'#/control/inbox?task=a%261&project=atlas');
});
test('recherche par fournisseur sans divulguer les instructions',()=>{
 const r=ask('Cherche mes missions Claude');
 assert.equal(r.links[0].href,'#/control/missions?mission=a%261&project=atlas');
 assert.doesNotMatch(JSON.stringify(r),/secret/);
});
test('aucune ouverture ambiguë ni élargissement de projet',()=>{
 assert.equal(ask('Retrouve mes tâches',{...data,actions:[a,a]}).links.length,0);
 assert.equal(ask('Retrouve mes tâches Nova',data,'atlas').kind,'help');
 assert.equal(ask('Montre mes tâches introuvables').links.length,0);
 assert.equal(ask('Retrouve mes missions',{...data,missions:[{...a,project:'missing'}]}).links.length,0);
});
test('liste bornée et aucune proposition d’écriture',()=>{
 const r=ask('Retrouve mes tâches',{...data,actions:Array.from({length:12},(_,i)=>({...a,id:String(i)}))});
 assert.equal(r.links.length,8);assert.match(r.text,/12/);assert.equal(r.action,undefined);
 assert.equal(ask('Recherche la tâche créer un devis').kind,'read');
});