import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync('assets/command-center.js','utf8');
const a=src.indexOf('function goalNextActions('),b=src.indexOf('function goalCriterionReview(',a);
assert.ok(a>=0&&b>a);
const {goalNextActions,goalNextActionPanel}=new Function('h',src.slice(a,b)+';return {goalNextActions,goalNextActionPanel}')(
 s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'));
const item=(index,state,review=null,status='todo')=>({index,state,review,step:{title:'Étape '+index},task:['done','open','cancelled'].includes(state)?{id:'t'+index,status}:null});
test('goal next actions separate task completion from manual criterion verification and prioritize blockers',()=>{
 const progress={criteria:[item(0,'none'),item(1,'done'),item(2,'open',null,'blocked'),item(3,'missing'),item(4,'cancelled'),item(5,'open'),item(6,'done',{evidence:'ok'}),item(7,'open',{evidence:'ok'})]};
 assert.deepEqual(goalNextActions(progress).map(r=>r.kind),['check-link','blocked','review','cancelled','work','prepare','reconcile']);
 assert.match(goalNextActions(progress).find(r=>r.index===1).label,/preuve/);
 assert.equal(goalNextActions(progress).some(r=>r.index===6),false);
});
test('ambiguous and missing references never propose a new task, even with criterion approval',()=>{
 const progress={criteria:['legacy','missing','conflict','unknown'].map((s,i)=>item(i,s,{evidence:'ok'}))};
 const before=JSON.stringify(progress);
 assert.ok(goalNextActions(progress).every(r=>r.kind==='check-link'));
 assert.equal(JSON.stringify(progress),before);
});
test('goal panel escapes titles, omits proof and exposes exact criterion destination',()=>{
 const progress={criteria:[{...item(0,'done'),step:{title:'<script>title</script>'},review:null},{...item(1,'open',{evidence:'PRIVATE-PROOF'}),step:{title:'Suivi'}}]};
 const html=goalNextActionPanel({id:'goal-one'},progress);
 assert.doesNotMatch(html,/<script>|PRIVATE-PROOF/);
 assert.match(html,/&lt;script&gt;/);
 assert.match(html,/data-goal-jump="goal-one" data-goal-jump-index="0"/);
 assert.match(src,/inbox\?task='\+encodeURIComponent\(item.task.id\)/);
 assert.match(src,/rows.length!==1/);
});
