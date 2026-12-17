import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const data=JSON.parse(read('data/control-ia-delivery.json'));
const registry=JSON.parse(read('data/control-ia-requirements.json'));
const ctx={window:{}};
runInNewContext(read('assets/control-delivery.js').replace('window.CONTROL_DELIVERY={mount,inspect}', 'window.CONTROL_DELIVERY={mount,inspect,reviewPlan,proofLinks}'),ctx);
const {inspect,reviewPlan,proofLinks}=ctx.window.CONTROL_DELIVERY;
test('V1 – tickets principaux, critères et scénarios distincts',()=>{
 const rows=reviewPlan(inspect(data),registry);
 assert.equal(rows.length,9);
 assert.equal(rows.flatMap(r=>r.criteria).length,36);
 assert.equal(new Set(rows.flatMap(r=>r.tickets)).size,22);
 assert.equal(new Set(rows.flatMap(r=>r.scenarios.map(s=>s.id))).size,42);
 const account=rows.find(r=>r.id==='CONTROL-ACCOUNT');
 assert.ok(account.tickets.includes('BACK-004'));
 assert.equal(account.scenarios.filter(s=>s.id==='T-16').length,1);
 assert.equal(account.scenarios.find(s=>s.id==='T-16').status,registry.scenarios.find(s=>s.id==='T-16').verification);
});
test('V1 – rejet des doublons, liens inconnus et validations non booléennes',()=>{
 const invalid=structuredClone(registry);
 invalid.scenarios[0]=invalid.scenarios[1];
 assert.throws(()=>reviewPlan(data,invalid));
 const broken=structuredClone(registry);
 broken.tickets[0].acceptance_scenarios.push('T-99');
 assert.throws(()=>reviewPlan(data,broken));
 const bad=structuredClone(data);
 bad.capabilities[0].acceptance[0].verified='false';
 assert.throws(()=>inspect(bad));
});
test('V1 – preuves publiques uniquement, dédupliquées',()=>{
 const url='https://github.com/cosscoll/Avancement-Projet/actions/runs/123';
 assert.deepEqual([...proofLinks([url,{url},null,'javascript:alert(0)',url+'?secret=a',url.replace('.com','.com.evil')])],[url]);
});
