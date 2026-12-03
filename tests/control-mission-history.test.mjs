import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync('assets/command-center.js','utf8');
const a=src.indexOf('function missionHistorySnapshot('),b=src.indexOf('function missionHandoffCandidates(',a);
assert.ok(a>=0&&b>a);
const {missionHistoryUpdate,missionHistoryRead,missionHistoryContent}=new Function('h',src.slice(a,b)+';return {missionHistoryUpdate,missionHistoryRead,missionHistoryContent}')(
 s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'));
const time='2026-12-03T13:36:00.000Z';
test('mission incident and approved proof survive correction and subsequent reopening',()=>{
 const m={id:'a',planId:'p',status:'todo',at:time,result:''};
 missionHistoryUpdate(m,{status:'error',result:'Test bloqué'},'missions',time);
 missionHistoryUpdate(m,{status:'review',result:'Corrigé',evidence:'test 1'},'missions',time);
 missionHistoryUpdate(m,{status:'done',result:'Corrigé',evidence:'test 1',evidenceApproved:true},'missions',time);
 missionHistoryUpdate(m,{status:'todo',result:'Nouvelle tentative',evidence:'',evidenceApproved:false},'missions',time);
 assert.deepEqual(m.missionHistory.entries.map(e=>e.status),['todo','error','review','done','todo']);
 assert.equal(m.missionHistory.entries[1].result,'Test bloqué');
 assert.equal(m.missionHistory.entries[3].proof,'test 1');assert.equal(m.missionHistory.entries[3].approved,true);
 assert.equal(m.result,'Nouvelle tentative');
});
test('legacy baseline, independent proof, no-op and safe rendering',()=>{
 const m={status:'error',result:'<script>incident</script>',proofUrl:'https://example.org/test'};
 missionHistoryUpdate(m,{status:'review',result:'reprise',proofUrl:'https://example.org/new'},'command',time);
 assert.equal(m.missionHistory.entries[0].at,'');
 assert.equal(m.missionHistory.entries[0].source,'baseline');
 assert.equal(m.missionHistory.entries[0].proof,'https://example.org/test');
 const raw=JSON.stringify(m.missionHistory);
 missionHistoryUpdate(m,{status:'review',result:'reprise',proofUrl:'https://example.org/new'},'command',time);
 assert.equal(JSON.stringify(m.missionHistory),raw);
 const html=missionHistoryContent(m);assert.doesNotMatch(html,/<script>/);assert.match(html,/&lt;script&gt;/);
});
test('bounded history records omitted states and preserves newest content exactly',()=>{
 const m={status:'todo',result:''};
 for(let i=0;i<25;i++)missionHistoryUpdate(m,{status:'review',result:'état '+i+' '+('x'.repeat(13900)),proofUrl:'https://example.org/'+i},'command',time);
 const d=missionHistoryRead(m);assert.ok(d.entries.length<=12&&JSON.stringify(d).length<=100000);
 assert.ok(d.omitted>0);assert.equal(d.entries.at(-1).result,m.result);assert.match(missionHistoryContent(m),/retiré/);
 const legacy={status:'error',result:'x'.repeat(15000)};
 missionHistoryUpdate(legacy,{status:'todo',result:''},'missions',time);
 assert.equal(legacy.missionHistory.entries[0].truncated,true);
});
test('corrupt journal refuses modification; history is never added to handoff text',()=>{
 const m={status:'error',result:'x',missionHistory:{entries:[{}],omitted:0}};
 const before=JSON.stringify(m);
 assert.throws(()=>missionHistoryUpdate(m,{status:'review',result:'y'},'missions',time),/Historique local invalide/);
 assert.equal(JSON.stringify(m),before);
 const share=src.slice(src.indexOf('function missionShareText('),src.indexOf('function delegationDraft('));
 const handoff=src.slice(src.indexOf('function missionHandoffText('),src.indexOf('function objectiveMissionInput('));
 assert.doesNotMatch(share+handoff,/missionHistory/);
 assert.match(src,/commitLocal\(\(\)=>missionHistoryUpdate\(m,/);
 assert.match(src,/commitLocal\(\(\)=>missionHistoryUpdate\(orig,/);
});
