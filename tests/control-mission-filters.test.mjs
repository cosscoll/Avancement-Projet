import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync('assets/command-center.js','utf8');
const a=src.indexOf('function filterMissionRows('),b=src.indexOf('function missions(',a);
assert.ok(a>=0&&b>a);
const sandbox=vm.createContext({});vm.runInContext(src.slice(a,b),sandbox);
const filter=sandbox.filterMissionRows;
const rows=[{id:'a',project:'ucp',status:'review',title:'Révision',provider:'Claude',instruction:'Vérifier le devis'},{id:'b',project:'iagile',status:'review',title:'Révision',provider:'Gemini'},{id:'c',project:'ucp',status:'error',title:'Échec'},{id:'d',project:'',status:'todo',title:'Général'}];
const ids=opts=>Array.from(filter(rows,opts),m=>m.id);
test('mission filters intersect exact project, state and accent-insensitive search',()=>{
 assert.deepEqual(ids({project:'ucp',status:'review',query:'revision'}),['a']);
 assert.deepEqual(ids({project:'ucp',query:'verifier'}),['a']);
 assert.deepEqual(ids({status:'review'}),['a','b']);
 assert.deepEqual(ids({project:'ucp',status:'error'}),['c']);
 assert.deepEqual(ids({project:''}),['d']);
 assert.deepEqual(ids({project:'unknown'}),[]);
 assert.deepEqual(ids({query:'gemini'}),['b']);
});
test('filtering is read-only and preserves ordering, does not expose a different project',()=>{
 const before=JSON.stringify(rows);
 assert.deepEqual(ids({}),['a','b','c','d']);
 assert.deepEqual(ids({project:'ucp',query:'gemini'}),[]);
 assert.equal(JSON.stringify(rows),before);
 assert.match(src,/row.hidden=!show/);
 assert.match(src,/c.checked=false/);
});
