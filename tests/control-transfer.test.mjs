import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto,createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../assets/control-backup-review.js',import.meta.url),'utf8');
function load(crypto){const window={};runInNewContext(source,{window,crypto});return window.CONTROL_BACKUP_REVIEW}
const {fingerprint,transferCheck}=load(webcrypto);
test('empreinte sur les octets exacts, accents et retours compris',async()=>{
 const raw='{"titre":"école"}\r\n',digest=await fingerprint(new Blob([raw]));
 assert.equal(digest,createHash('sha256').update(raw).digest('hex'));
 assert.equal(transferCheck(' '+digest.toUpperCase()+' ',digest).matched,true);
 assert.equal(transferCheck(digest,await fingerprint(new Blob([raw.trim()]))).ok,false);
});
test('aucune référence requise pour les sauvegardes historiques',()=>{
 assert.equal(transferCheck('','').ok,true);assert.equal(transferCheck('','').matched,false);
 for(const value of ['x','1'.repeat(63),'g'.repeat(64),'0'.repeat(65)])assert.equal(transferCheck(value,value).ok,false);
});
test('comparaison demandée impossible sans calcul fiable',async()=>{
 assert.equal(await load(null).fingerprint(new Blob(['x'])),'');
 assert.equal(transferCheck('f'.repeat(64),'').ok,false);
 assert.equal(await fingerprint({size:2,arrayBuffer:async()=>new ArrayBuffer(1)}),'');
 let read=false;
 assert.equal(await fingerprint({size:6000001,arrayBuffer:async()=>{read=true}}),'');assert.equal(read,false);
});
