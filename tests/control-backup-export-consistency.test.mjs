import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../assets/command-center.js',import.meta.url),'utf8');
const reviewSource=readFileSync(new URL('../assets/control-backup-review.js',import.meta.url),'utf8');
const reviewerWindow={};
new Function('window',reviewSource)(reviewerWindow);
const reviewer=reviewerWindow.CONTROL_BACKUP_REVIEW;
const studioWindow={};
new Function('window',readFileSync(new URL('../assets/control-ai-studio-core.js',import.meta.url),'utf8'))(studioWindow);
const studioCore=studioWindow.CONTROL_AI_STUDIO_CORE;
const preparer=source.match(/function prepareBackupExport\(\)\{[\s\S]*?\n\}/)?.[0];
const readStore=source.match(/function readBackupStore\(key\)\{[^\n]+/)?.[0];
const validate=source.slice(source.indexOf('function validateBackupData(data){'),source.indexOf('function prepareBackupExport(){'));
assert.ok(preparer&&readStore&&validate,'Use real backup export code, not a reimplementation');

function harness(){
 const keys=reviewer.storeKeys;
 const store=new Map([
  [keys[0],JSON.stringify({actions:[{id:'task-1'}],missions:[]})],
  [keys[1],JSON.stringify({projects:{first:{name:'Projet un'}}})],
  [keys[2],JSON.stringify({drafts:[{id:'draft-a'}]})]
 ]);
 let callback=null;
 const storage={
  getItem(k){const v=store.get(k)??null;if(callback)callback(k);return v},
  setItem(k,v){store.set(k,v)}
 };
 const loaded=storage.getItem(keys[0]);
 const db=JSON.parse(loaded);
 const make=()=>new Function('window','localStorage','db','localLastLoadedRaw',"const HUB='control-hub-v2', AUTOS='control-automations-v1', STUDIO='control-ai-studio-v1';\n"+readStore+'\n'+validate+'\n'+preparer+'\nreturn prepareBackupExport;')(
  {CONTROL_BACKUP_REVIEW:reviewer,CONTROL_AI_STUDIO_CORE:studioCore},storage,db,loaded
 );
 return {store,storage,db,keys,make,setOnRead:fn=>{callback=fn}};
}

test('export uses the loaded command only if no other tab has replaced it',()=>{
 const h=harness(),original=h.make()();
 assert.deepEqual(original.data.command.actions,[{id:'task-1'}]);
 h.store.set(h.keys[0],JSON.stringify({actions:[{id:'newer'}],missions:[]}));
 assert.throws(h.make(),/autre onglet/);
 assert.deepEqual(h.db.actions,[{id:'task-1'}], 'stale local editor must not be silently exported');
});
test('export reads all three current stores and prepares a private snapshot',()=>{
 const h=harness();
 h.store.set(h.keys[1],JSON.stringify({projects:{latest:{name:'Récent'}}}));
 h.store.set(h.keys[2],JSON.stringify({drafts:[{id:'latest'}]}));
 const prepared=h.make()();
 assert.equal(prepared.data.hub.projects.latest.name,'Récent');
 assert.equal(prepared.data.automations.drafts[0].id,'latest');
 assert.ok(reviewer.unchanged(h.storage,prepared.original));
});
test('mid-preparation edits abort instead of producing mixed-time backups',()=>{
 const h=harness();
 let reads=0;
 h.setOnRead(key=>{
  if(++reads===6)h.store.set(h.keys[2],JSON.stringify({drafts:[{id:'changed during export'}]}));
 });
 assert.throws(h.make(),/Les données ont changé pendant la préparation/);
});
test('invalid project JSON is never replaced by empty backup content',()=>{
 const h=harness();
 h.store.set(h.keys[1],'{malformed');
 assert.throws(h.make(),SyntaxError);
 assert.equal(h.store.get(h.keys[1]),'{malformed');
});
test('download is guarded after asynchronous encryption and cannot leak stale content',()=>{
 const exportHandler=source.slice(source.indexOf("registerForm('#export-data'"),source.indexOf("$('#main [data-act=\"download-corrupt\"]')"));
 assert.match(exportHandler,/prepareBackupExport\(\)/);
 assert.match(exportHandler,/await pack\(exportData\.data,pw\)/);
 assert.match(exportHandler,/if\(!window\.CONTROL_BACKUP_REVIEW\.unchanged\(localStorage,exportData\.original\)\)return toast/);
 assert.ok(exportHandler.indexOf('unchanged(localStorage,exportData.original)')<exportHandler.indexOf('new Blob('));
 assert.doesNotMatch(exportHandler,/command:db,hub:getStorage\(HUB\)/);
});

test('a change during asynchronous encryption cancels download before creating a file',async()=>{
 const handler=source.slice(source.indexOf("registerForm('#export-data'"),source.indexOf("$('#main [data-act=\"download-corrupt\"]')"));
 let run=null,downloads=0,blobs=0;
 const notices=[];
 const reviewer={...reviewerWindow.CONTROL_BACKUP_REVIEW,unchanged:()=>false};
 const factory=new Function('registerForm','localStoreCorrupt','backupStorageIssues','toast','pack','prepareBackupExport','window','localStorage','Blob','document','URL','setTimeout','Date','let exportGeneration=0;const $=()=>({});\n'+handler);
 factory((selector,fn)=>{assert.equal(selector,'#export-data');run=fn},false,()=>[],x=>notices.push(x),
  async()=>({format:'control-v2-aes-gcm'}),()=>({data:{command:{}},original:[null,null,null]}),
  {CONTROL_BACKUP_REVIEW:reviewer},{},
  class{constructor(){blobs++;this.size=100}},
  {createElement(){downloads++;return{click(){},remove(){}}},body:{appendChild(){}}},
  {createObjectURL(){downloads++;return'blob:example'},revokeObjectURL(){}},()=>{},Date);
 assert.equal(typeof run,'function');
 await run({get:()=>''},{isConnected:true});
 assert.equal(blobs,0);
 assert.equal(downloads,0);
 assert.match(notices.join(' '),/changé pendant le chiffrement/);
});

test('unchanged snapshot still produces a normal downloaded backup',async()=>{
 const handler=source.slice(source.indexOf("registerForm('#export-data'"),source.indexOf("$('#main [data-act=\"download-corrupt\"]')"));
 let run=null,clicks=0,blobs=0;
 const notices=[];
 new Function('registerForm','localStoreCorrupt','backupStorageIssues','toast','pack','prepareBackupExport','window','localStorage','Blob','document','URL','setTimeout','Date','let exportGeneration=0;const $=()=>({});\n'+handler)(
  (_,fn)=>{run=fn},false,()=>[],x=>notices.push(x),async()=>({format:'control-v2-plain'}),
  ()=>({data:{command:{actions:[]}},original:[null,null,null]}),
  {CONTROL_BACKUP_REVIEW:{...reviewer,unchanged:()=>true}},{},
  class{constructor(){blobs++;this.size=100}},
  {createElement(){return{click(){clicks++},remove(){}}},body:{appendChild(){}}},
  {createObjectURL(){return 'blob:example'},revokeObjectURL(){}},()=>{},Date);
 await run({get:()=>''},{isConnected:true});
 assert.equal(blobs,1);
 assert.equal(clicks,1);
 assert.match(notices.join(' '),/Fichier téléchargé/);
});

test('unified export includes the existing Studio IA snapshot and checks concurrent changes',()=>{
 const h=harness();const studio={version:1,imports:[],memories:[],agents:[]};
 h.store.set('control-ai-studio-v1',JSON.stringify(studio));
 const actual=h.make()();
 assert.equal(actual.data.studio.version,1);
 assert.equal(actual.original.length,4);
 assert.ok(reviewer.unchanged(h.storage,actual.original));
 h.store.set('control-ai-studio-v1',JSON.stringify({...studio,memories:[{id:'changed'}]}));
 assert.equal(reviewer.unchanged(h.storage,actual.original),false);
});
test('legacy exports without Studio data omit the section so they cannot erase existing agents',()=>{
 const h=harness();const b=h.make()();
 assert.equal(Object.hasOwn(b.data,'studio'),false);
});
