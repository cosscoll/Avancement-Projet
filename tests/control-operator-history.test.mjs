import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../assets/command-center.js',import.meta.url),'utf8');
const code=source.slice(source.indexOf('function operatorHistory('),source.indexOf('function localai(){'));
const record={scope:'local',outcome:'saved',type:'create_action',project:'p',title:'Réviser devis',id:'r1',task_id:'t&2',signature:'private'};
const task={id:'t&2',project:'p'};
const make=(operatorAudit,actions=[task])=>new Function('ctx','db',code+';return operatorHistory')({projects:[{id:'p',name:'Toulouse'},{id:'q',name:'Lyon'}]},{actions,operatorAudit});
test('recherche multi-termes et lien exact limité au projet',()=>{
 const query=make([record,{...record,id:'r2',project:'q'}]);
 assert.equal(query('p','devis reviser Toulouse')[0].href,'#/control/inbox?task=t%262&project=p');
 assert.equal(query('q')[0].href,'');
 assert.equal(query('unknown').length,0);
 assert.equal(query('general','r2').length,1);
 assert.ok(!JSON.stringify(query('general')).includes('private'));
});
test('aucun raccourci pour une tâche supprimée ou ambiguë',()=>{
 for(const data of [[],[task,task],[task,{...task,project:'q'}]])assert.equal(make([record],data)('general')[0].href,'');
});
test('historique récent borné aux opérations locales confirmées',()=>{
 const rows=Array.from({length:205},(_,i)=>({...record,id:'r'+i}));
 assert.equal(make(rows)('p').length,200);
 assert.equal(make(rows)('p')[0].id,'r204');
 assert.equal(make([null,{...record,outcome:'failed'},{...record,scope:'cloud'},{...record,project:'absent'}])('general').length,0);
});
