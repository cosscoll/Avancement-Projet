import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../assets/cloud-app.js',import.meta.url),'utf8').split('window.CONTROL_HELP?.setAdapter(')[0];
function fixture(){
 const dom=new Map();
 function getElementById(id){
  if(!dom.has(id))dom.set(id,{textContent:'',innerHTML:'',style:{}});
  return dom.get(id);
 }
 let user='A',items=[],projects=[],cancelled=0;
 const client={
  auth:{getUser:async()=>({data:{user:{id:user}}})},
  from(table){
   return {select(){return this},eq(){return this},order(){return this},
    maybeSingle:async()=>({data:null}),
    range:async()=>{const data=await (table==='control_projects'?projects:items);return {data,count:data.length}}};
  }
 };
 let expire;
 const context={window:{},document:{getElementById,querySelectorAll:()=>[{click(){cancelled++}}]},setTimeout(fn,ms){if(ms===20000)expire=fn;return ms},clearTimeout(ms){if(ms===20000)expire=null},mock:client};
 runInNewContext(source+`
 client=mock;render=()=>{};
 globalThis.api={verifiedSession,reload,visible,cache:()=>cache,seed:()=>{searchFilter='A';terms='A';picked='A';page='project'},fields:()=>[searchFilter,terms,picked,page]};
 `,context);
 return {...context.api,expire:()=>expire(),el:getElementById,setUser:v=>user=v,setItems:v=>items=v,setProjects:v=>projects=v,cancelled:()=>cancelled};
}
test('Cloud simulé – un changement de compte efface les anciens repères avant la lecture suivante',async()=>{
 const f=fixture();await f.verifiedSession();f.seed();
 for(const id of ['cloud-side-projects','control-location','toast'])f.el(id).textContent='privé A';
 f.setUser('B');f.setItems([{owner_id:'A',id:'other'}]);await f.verifiedSession();
 assert.deepEqual([...f.fields()],['','','','projects']);
 for(const id of ['cloud-side-projects','control-location','toast'])assert.doesNotMatch(f.el(id).textContent,/privé A/);
 assert.equal(f.cache().items.length,0);
 assert.match(f.el('cloud-sync-state').textContent,/Aucune lecture/);
 assert.ok(f.cancelled()>=2);
});
test('Cloud simulé – instantané incohérent refusé, indicateur persistant puis récupération',async()=>{
 const f=fixture();await f.verifiedSession();const previous=f.cache();
 f.setItems([{id:'task',owner_id:'A',project_id:'missing'}]);
 assert.equal(await f.reload(true),false);
 assert.equal(f.cache(),previous);
 assert.match(f.el('cloud-sync-state').textContent,/anciennes/);
 f.setProjects([{id:'missing',owner_id:'A'}]);
 assert.equal(await f.reload(true),true);
 assert.match(f.el('cloud-sync-state').textContent,/Projets : 1 · Éléments : 1/);
 f.setUser('');await f.verifiedSession();
 assert.equal(f.el('cloud-sync-state').hidden,true);
 assert.equal(f.el('cloud-sync-state').textContent,'');
});
test('Cloud simulé – une lecture tardive du compte A laisse intact le compte B',async()=>{
 const f=fixture();await f.verifiedSession();
 let resolve;f.setItems(new Promise(done=>resolve=done));
 const pending=f.reload();f.setUser('B');f.setItems([{id:'B1',owner_id:'B'}]);await f.verifiedSession();
 const status=f.el('cloud-sync-state').textContent;
 resolve([{id:'A1',owner_id:'A'}]);
 assert.equal(await pending,false);
 assert.equal(f.cache().items[0].id,'B1');
 assert.equal(f.el('cloud-sync-state').textContent,status);
 assert.equal(f.el('refresh').disabled,false);
});

test('Cloud simulé – après expiration, une réponse tardive ne remplace pas la nouvelle lecture',async()=>{
 const f=fixture();await f.verifiedSession();
 const previous=f.cache();
 let resolve;f.setItems(new Promise(done=>resolve=done));
 const slow=f.reload(true);
 f.expire();
 assert.equal(await slow,false);
 assert.equal(f.cache(),previous);
 assert.equal(f.el('refresh').disabled,false);
 assert.match(f.el('cloud-sync-state').textContent,/anciennes/);
 f.setItems([{id:'fresh',owner_id:'A'}]);
 assert.equal(await f.reload(true),true);
 resolve([{id:'late',owner_id:'A'}]);
 await new Promise(done=>setImmediate(done));
 assert.equal(f.cache().items[0].id,'fresh');
});
