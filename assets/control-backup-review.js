/* CONTROL Backup Review — local, read-only comparison of an imported backup.
   No file upload, external connectivity, or mutation. A preview is not consent. */
(()=>{'use strict';
const BUCKETS=Object.freeze([
 ['actions','Actions'],['missions','Missions'],['events','Événements'],
 ['meetings','Visios'],['decisions','Décisions'],['clients','Clients locaux'],['goalPlans','Plans'],
 ['websites','Sites et brouillons'],['messages','Messages locaux'],['resources','Ressources documentaires'],
 ['expenses','Dépenses déclarées'],['income','Revenus déclarés'],['operatorAudit','Journal des actions de l’assistant']
]);
const MAX_BACKUP_BYTES=6000000;
function fitsBackupSize(bytes){return Number.isSafeInteger(bytes)&&bytes>0&&bytes<=MAX_BACKUP_BYTES}
const storeKeys=Object.freeze(['control-command-v1','control-hub-v2','control-automations-v1','control-ai-studio-v1']);
const safeObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function amount(v){return Array.isArray(v)?v.length:0}
// The live Hub uses top-level project IDs, not the historical hub.projects map.
// Use wrapper IDs without exposing project keys, values or titles in the result.
const HUB_META=new Set(['custom','projects','uxRecent','memo']);
function workspaceRecords(hub){
 return Object.entries(safeObject(hub)?hub:{}).filter(([key,value])=>!HUB_META.has(key)&&safeObject(value)).map(([id,value])=>({id,value}));
}
function mapRecords(value){return safeObject(value)?Object.entries(value).map(([id,value])=>({id,value})):[]}
function legacyMemoRecords(hub){return typeof hub?.memo==='string'?[{id:'legacy-memo',value:hub.memo}]:[]}
function automationRecords(automations){return (Array.isArray(automations?.extra)?automations.extra:[]).map(row=>({id:safeObject(row)?row.uid:null,value:row}))}
function rulesRecords(command){return typeof command?.globalRules==='string'?[{id:'global-rules',value:command.globalRules}]:[]}
function hubScopeIssues(hub){
 if(!safeObject(hub))return ['structure'];
 const issues=[];
 if(Object.hasOwn(hub,'uxRecent')&&(!Array.isArray(hub.uxRecent)||hub.uxRecent.some(v=>typeof v!=='string')))issues.push('recent');
 for(const [key,value] of Object.entries(hub)){
  if(HUB_META.has(key))continue;
  if(!safeObject(value)){issues.push('workspace');continue}
  for(const field of ['chats','links','pilotChat']){
   if(Object.hasOwn(value,field)&&(!Array.isArray(value[field])||value[field].some(row=>!safeObject(row))))issues.push('collection');
  }
  if(Object.hasOwn(value,'customProviders')&&(!Array.isArray(value.customProviders)||value.customProviders.some(v=>typeof v!=='string')))issues.push('providers');
  for(const field of ['spaces','reports']){
   if(Object.hasOwn(value,field)&&(!safeObject(value[field])||Object.values(value[field]).some(row=>field==='spaces'?typeof row!=='string':!safeObject(row))))issues.push('map');
  }
  for(const field of ['memo','projectUrl'])if(Object.hasOwn(value,field)&&typeof value[field]!=='string')issues.push('text');
 }
 return [...new Set(issues)];
}
// Older exports contain only the Hub. Never interpret a complete CONTROL
// backup, arbitrary JSON, or a prototype-mutating key as project data.
function validateProjectArchive(hub,catalog=[]){
 if(!safeObject(hub)||hubScopeIssues(hub).length||Object.hasOwn(hub,'format')||Object.hasOwn(hub,'command')||Object.hasOwn(hub,'automations'))return {ok:false,reason:'structure'};
 if(Object.hasOwn(hub,'memo')&&typeof hub.memo!=='string')return {ok:false,reason:'structure'};
 if(Object.hasOwn(hub,'projects')&&!safeObject(hub.projects))return {ok:false,reason:'structure'};
 const custom=Object.hasOwn(hub,'custom')?hub.custom:[];
 const ids=new Set((Array.isArray(catalog)?catalog:[]).filter(safeObject).map(x=>x.id));
 if(!Array.isArray(custom)||custom.length>15000)return {ok:false,reason:'projects'};
 for(const project of custom){
  if(!safeObject(project)||typeof project.id!=='string'||!project.id.trim()||project.id.length>180||/[\u0000-\u001f]/.test(project.id)||typeof project.name!=='string'||!project.name.trim()||HUB_META.has(project.id)||ids.has(project.id))return {ok:false,reason:'projects'};
  ids.add(project.id);
 }
 const stack=[hub];let visited=0;
 while(stack.length){
  const node=stack.pop();if(!node||typeof node!=='object')continue;
  if(++visited>60000)return {ok:false,reason:'structure'};
  for(const key of Object.keys(node)){
   if(['__proto__','prototype','constructor'].includes(key))return {ok:false,reason:'structure'};
   const child=node[key];if(child&&typeof child==='object')stack.push(child);
  }
 }
 if(custom.some(p=>['__proto__','prototype','constructor','toString','valueOf','hasOwnProperty','isPrototypeOf','propertyIsEnumerable','toLocaleString','__defineGetter__','__defineSetter__','__lookupGetter__','__lookupSetter__'].includes(p.id)))return {ok:false,reason:'projects'};
 return {ok:true,reason:'valid'};
}
function projectArchiveReview(next,previous,catalog=[]){
 const valid=validateProjectArchive(next,catalog);
 if(!valid.ok)return valid;
 if(!safeObject(previous))return {ok:false,reason:'current'};
 const diff=compare({command:{},hub:next,automations:{}},{command:{},hub:previous,automations:{}});
 return {ok:true,reason:'valid',changes:diff.changes.filter(x=>['projects','custom-projects','workspace-records','legacy-memo'].includes(x.key)),totalRemoved:diff.totalRemoved,totalModified:diff.totalModified,uncertain:diff.uncertain.length>0};
}
function list(data){
 const command=safeObject(data?.command)?data.command:{};
 const hub=safeObject(data?.hub)?data.hub:{};
 const automations=safeObject(data?.automations)?data.automations:{};
 const studio=safeObject(data?.studio)?data.studio:{};
 const result=BUCKETS.map(([key,label])=>({key,label,after:amount(command[key])}));
 const projectCount=safeObject(hub.projects)?Object.keys(hub.projects).length:amount(hub.projects);
 const customProjects=amount(hub.custom);
 const automationCount=amount(automations.entries)||amount(automations.automations)||amount(automations.drafts);
 result.push({key:'projects',label:'Espaces projets (ancien format)',after:projectCount});
 result.push({key:'workspace-records',label:'Contenu des espaces projets',after:workspaceRecords(hub).length});
 result.push({key:'legacy-memo',label:'Anciennes notes générales',after:legacyMemoRecords(hub).length});
 result.push({key:'automation-local',label:'Fiches d’automatisation locales',after:automationRecords(automations).length});
 result.push({key:'automation-edits',label:'Brouillons d’automatisation modifiés',after:mapRecords(automations.edits).length});
 result.push({key:'global-rules',label:'Règles générales de CONTROL',after:rulesRecords(command).length});
 result.push({key:'custom-projects',label:'Projets personnalisés',after:customProjects});
 for(const [bucket,label] of [['imports','Conversations du Studio IA'],['memories','Mémoires du Studio IA'],['agents','Agents du Studio IA']])result.push({key:'studio-'+bucket,label,after:amount(studio[bucket])});
 result.push({key:'automations',label:'Brouillons de programmation',after:automationCount});
 result.push({key:'scenarios',label:'Scénarios locaux',after:amount(automations.scenarios)});
 result.push({key:'scenario-history',label:'Historique des simulations',after:amount(automations.scenarioHistory)});
 return result;
}
// Serialized data comes from verified JSON, never an executable object source.
// Compare records only by unique stable IDs. Legacy rows without IDs remain "unknown".
function canonical(value,depth=0){
 if(depth>80)throw Error('Arbre trop profond pour une comparaison fiable.');
 if(Array.isArray(value))return '['+value.map(x=>canonical(x,depth+1)).join(',')+']';
 if(safeObject(value))return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k],depth+1)).join(',')+'}';
 return JSON.stringify(value);
}
function compareRecords(after,before){
 const a=Array.isArray(after)?after:[],b=Array.isArray(before)?before:[];
 const keyed=items=>{
  const ids=items.map(x=>safeObject(x)&&typeof x.id==='string'&&x.id.length>0&&x.id.length<=128?x.id:null);
  return ids.every(Boolean)&&new Set(ids).size===ids.length;
 };
 if(!keyed(a)||!keyed(b)){
  return {added:Math.max(0,a.length-b.length),removed:Math.max(0,b.length-a.length),modified:null,uncertain:!!(a.length&&b.length)};
 }
 const x=new Map(a.map(row=>[row.id,row])),y=new Map(b.map(row=>[row.id,row]));
 let added=0,removed=0,modified=0,uncertain=false;
 for(const id of x.keys())if(!y.has(id))added++;
 for(const id of y.keys())if(!x.has(id))removed++;
 for(const [id,row] of x)if(y.has(id)){
  try{if(canonical(row)!==canonical(y.get(id)))modified++}catch{uncertain=true}
 }
 return {added,removed,modified:uncertain?null:modified,uncertain};
}
function compare(next,current){
 if(!safeObject(next)||!safeObject(next.command)||!safeObject(next.hub)||!safeObject(next.automations))throw Error('Structure de sauvegarde incomplète.');
 const previous=safeObject(current)?current:{};
 const before=new Map(list(previous).map(x=>[x.key,x.after]));
 const keepStudio=Object.hasOwn(next,'studio')?next:{...next,studio:previous.studio};
 const changes=list(keepStudio).map(x=>{
  const oldCount=before.get(x.key)||0;
  if(BUCKETS.some(b=>b[0]===x.key)){
   return {...x,before:oldCount,...compareRecords(next.command[x.key],previous.command?.[x.key])};
  }
  if(x.key==='legacy-memo')return {...x,before:oldCount,...compareRecords(legacyMemoRecords(next.hub),legacyMemoRecords(previous.hub))};
  if(x.key==='workspace-records')return {...x,before:oldCount,...compareRecords(workspaceRecords(next.hub),workspaceRecords(previous.hub))};
  if(x.key==='automation-local')return {...x,before:oldCount,...compareRecords(automationRecords(next.automations),automationRecords(previous.automations))};
  if(x.key==='automation-edits')return {...x,before:oldCount,...compareRecords(mapRecords(next.automations.edits),mapRecords(previous.automations?.edits))};
  if(x.key==='global-rules')return {...x,before:oldCount,...compareRecords(rulesRecords(next.command),rulesRecords(previous.command))};
  if(x.key==='custom-projects'){
   return {...x,before:oldCount,...compareRecords(next.hub.custom,previous.hub?.custom)};
  }
  if(x.key==='scenarios'||x.key==='scenario-history'){const field=x.key==='scenarios'?'scenarios':'scenarioHistory';return {...x,before:oldCount,...compareRecords(next.automations[field],previous.automations?.[field])};}
  if(x.key.startsWith('studio-')){
   const field=x.key.slice('studio-'.length);
   return {...x,before:oldCount,...compareRecords(keepStudio.studio?.[field],previous.studio?.[field])};
  }
  // Hub/project settings and automation schema vary between CONTROL versions:
  // counts are estimates, never fabricate record-level certainty for these sources.
  return {...x,before:oldCount,added:Math.max(0,x.after-oldCount),removed:Math.max(0,oldCount-x.after),modified:null,uncertain:!!(oldCount&&x.after)};
 });
 const losses=changes.filter(x=>x.removed>0);
 const modified=changes.filter(x=>x.modified>0);
 const uncertain=changes.filter(x=>x.uncertain);
 return Object.freeze({
  changes,losses,modified,uncertain,studioPreservedFromLegacy:!Object.hasOwn(next,'studio'),
  totalBefore:changes.reduce((n,x)=>n+x.before,0),
  totalAfter:changes.reduce((n,x)=>n+x.after,0),
  totalRemoved:changes.reduce((n,x)=>n+x.removed,0),
  totalModified:changes.reduce((n,x)=>n+(x.modified||0),0),
  affected:changes.filter(x=>x.before!==x.after||x.modified>0||x.uncertain).length,
  note:'Le résultat contient uniquement des nombres. Les catégories sans identifiants stables peuvent avoir des modifications non mesurables. Les anciens fichiers conservent le Studio IA existant.'
 });
}
function snapshot(storage){
 return storeKeys.map(key=>{
  const value=storage.getItem(key);
  return value===null?null:String(value);
 });
}
function unchanged(storage,original){
 return Array.isArray(original)&&original.length===storeKeys.length&&
  storeKeys.every((key,i)=>storage.getItem(key)===original[i]);
}
// The actual restore writer is deliberately isolated from the read-only preview.
// Always compare all 4 storage keys before and between writes; on failure,
// roll back only keys whose values still equal the values written by this run.
function applyTransaction(storage,original,data,afterApply){
 if(!safeObject(data)||!safeObject(data.command)||!safeObject(data.hub)||!safeObject(data.automations))
  return {ok:false,reason:'invalid',rollbackUncertain:false};
 const old=Array.isArray(original)&&original.length===storeKeys.length?storeKeys.map((key,i)=>[key,original[i]]):[];
 if(old.length!==storeKeys.length)return {ok:false,reason:'invalid_snapshot',rollbackUncertain:false};
 if(!unchanged(storage,original))return {ok:false,reason:'concurrent',rollbackUncertain:false};
 const entries=[[storeKeys[0],data.command],[storeKeys[1],data.hub],[storeKeys[2],data.automations]];
 if(Object.hasOwn(data,'studio'))entries.push([storeKeys[3],data.studio]);
 const written=new Map();
 try{
  for(const [key,value] of entries){
   const currentExpected=original.map((raw,i)=>written.has(storeKeys[i])?written.get(storeKeys[i]):raw);
   if(!unchanged(storage,currentExpected))throw Error('CONCURRENT');
   const serialized=JSON.stringify(value);
   if(typeof serialized!=='string')throw Error('INVALID_DATA');
   storage.setItem(key,serialized);
   written.set(key,serialized);
   if(storage.getItem(key)!==serialized)throw Error('WRITE_MISMATCH');
  }
  // Recheck all keys immediately before marking a restore successful.
  if(!unchanged(storage,original.map((raw,i)=>written.has(storeKeys[i])?written.get(storeKeys[i]):raw)))
   throw Error('CONCURRENT');
  if(typeof afterApply==='function')afterApply();
  if(!unchanged(storage,original.map((raw,i)=>written.has(storeKeys[i])?written.get(storeKeys[i]):raw)))throw Error('CONCURRENT');
  return {ok:true,reason:'applied',rollbackUncertain:false};
 }catch(error){
  let rollbackUncertain=false;
  for(const [key,raw] of old){
   if(!written.has(key))continue;
   try{
    if(storage.getItem(key)!==written.get(key)){rollbackUncertain=true;continue}
    if(raw===null)storage.removeItem(key);else storage.setItem(key,raw);
    if(storage.getItem(key)!==raw)rollbackUncertain=true;
   }catch{rollbackUncertain=true}
  }
  return {ok:false,reason:error?.message==='CONCURRENT'?'concurrent':'storage',rollbackUncertain};
 }
}
// Error messages are whitelisted so parsing/provider errors cannot expose
// private file content or technical traces in a user-facing import notice.
function safeImportError(error){
 const raw=typeof error?.message==='string'?error.message:'';
 if(raw==='Format de sauvegarde inconnu.'||raw==='Enveloppe de sauvegarde invalide.'){
  return 'Ce fichier ne correspond pas à une sauvegarde CONTROL. Utilise un fichier JSON exporté depuis CONTROL.';
 }
 if(raw==='Mot de passe manquant.')return 'Cette sauvegarde est chiffrée : indique le mot de passe utilisé lors de son export.';
 if(raw==='Mot de passe incorrect ou sauvegarde chiffrée altérée.')return 'Mot de passe incorrect ou sauvegarde chiffrée altérée.';
 if(raw==='Métadonnées du fichier chiffré invalides.'||raw==='Métadonnées cryptographiques illisibles.'){
  return 'La sauvegarde chiffrée est incomplète ou endommagée. Essaie une autre copie.';
 }
 return 'Impossible de lire cette sauvegarde. Vérifie qu’il s’agit d’un fichier CONTROL complet et compatible.';
}
async function fingerprint(file){
 if(!fitsBackupSize(file?.size)||!globalThis.crypto?.subtle||typeof file.arrayBuffer!=='function')return '';
 try{
  const bytes=await file.arrayBuffer();
  if(bytes.byteLength!==file.size)return '';
  const digest=await globalThis.crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
 }catch{return ''}
}
function transferCheck(expected,actual){
 const wanted=String(expected??'').trim().toLowerCase();
 if(!wanted)return {ok:true,matched:false};
 if(!/^[a-f0-9]{64}$/.test(wanted))return {ok:false,error:'Empreinte invalide. Copiez les 64 caractères affichés sur le premier appareil.'};
 if(!actual)return {ok:false,error:'Comparaison indisponible sur ce navigateur. Aucune donnée modifiée.'};
 if(actual!==wanted)return {ok:false,error:'Empreintes différentes. Vérifiez le fichier et la référence sur le premier appareil. Restauration bloquée.'};
 return {ok:true,matched:true};
}
window.CONTROL_BACKUP_REVIEW=Object.freeze({fingerprint,transferCheck,compare,snapshot,unchanged,applyTransaction,safeImportError,hubScopeIssues,validateProjectArchive,projectArchiveReview,storeKeys,BUCKETS,MAX_BACKUP_BYTES,fitsBackupSize});
})();