import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const ctx={module:{exports:{}}};
runInNewContext(read('assets/control-data-audit.js'),ctx);
const {inspect,validDate}=ctx.module.exports;
const good=()=>({
 projects:[{id:'p1',name:'Projet 1'},{id:'p2',name:'Projet 2'}],
 clients:[{id:'c1',name:'Atelier confidentiel',status:'En cours',project:'p1',nextDue:'2026-11-08'}],
 actions:[{id:'a1',title:'Confidentiel : envoyer un devis',status:'todo',priority:'Normale',project:'p1',clientId:'c1',due:'2026-11-08'}]
});

test('clean, empty and legacy unlinked tasks have no false positives',()=>{
 const result=inspect(good());
 assert.equal(result.status,'clean');
 assert.deepEqual({...result.summary},{projects:2,clients:1,tasks:1});
 assert.equal(result.counts.errors,0);
 assert.equal(result.counts.warnings,0);
 assert.equal(result.issues.length,0);
 const old=good();delete old.actions[0].clientId;
 assert.equal(inspect(old).status,'clean');
 assert.equal(inspect().status,'clean');
});

test('reusable JSON fixtures have a valid backup envelope and explicit expected safety outcome',()=>{
 const good=JSON.parse(read('tests/fixtures/control-backup-valid-fictif.json'));
 const bad=JSON.parse(read('tests/fixtures/control-backup-duplicate-project-fictif.json'));
 for(const envelope of [good,bad]){
  assert.equal(envelope.format,'control-v2-plain');
  assert.ok(envelope.data?.command&&envelope.data?.hub&&envelope.data?.automations);
  assert.ok(Array.isArray(envelope.data.command.actions));
  assert.ok(Array.isArray(envelope.data.command.missions));
 }
 assert.equal(ctx.module.exports.inspectBackup(good.data,{catalogProjects:[]}).unrestorable,false);
 assert.equal(ctx.module.exports.inspectBackup(good.data,{catalogProjects:[]}).counts.errors,0);
 const duplicate=ctx.module.exports.inspectBackup(bad.data,{catalogProjects:[]});
 assert.equal(duplicate.unrestorable,true);
 assert.equal(duplicate.issues.filter(x=>x.code==='duplicate_id').length,1);
 assert.equal(JSON.stringify(good).includes('password'),false);
 assert.equal(JSON.stringify(bad).includes('service_role'),false);
});

test('backup preflight reports broken client links without assuming a complete project catalog',()=>{
 const file={
  command:{
   clients:[{id:'c1',name:'Organisation privée',project:'p1',status:'En cours'}],
   actions:[{id:'t1',title:'À faire',project:'p1',clientId:'c1',status:'todo'},
    {id:'t2',title:'Sans client',project:'p1',clientId:'missing',status:'todo'},
    {id:'t3',title:'Autre projet',project:'p2',clientId:'c1',status:'todo'}]
  },hub:{projects:{}},automations:{entries:[]}
 };
 const original=JSON.stringify(file);
 const audit=ctx.module.exports.inspectBackup(file);
 assert.equal(audit.counts.errors,2);
 assert.ok(audit.issues.some(x=>x.code==='orphan_client'));
 assert.ok(audit.issues.some(x=>x.code==='cross_project_client'));
 assert.ok(!audit.issues.some(x=>x.code==='orphan_project'),'Partial Hub catalog must never generate false missing-project warnings');
 assert.equal(JSON.stringify(file),original,'Backup preflight must be strictly read-only');
 assert.equal(JSON.stringify(audit).includes('Organisation privée'),false);
});
test('portable backup validates imported custom projects alongside the built-in catalog',()=>{
 const pack={
  hub:{custom:[{id:'custom-11',name:'Projet local importé'}]},
  command:{
   clients:[{id:'c',name:'Entreprise test',project:'custom-11'}],
   actions:[
    {id:'a1',title:'Tâche du projet personnalisé',project:'custom-11',clientId:'c'},
    {id:'a2',title:'Tâche catalogue',project:'core-project'},
    {id:'a3',title:'Ancien projet inexistant',project:'lost-project'}
   ]
  }
 };
 const before=JSON.stringify(pack);
 const known=[{id:'core-project',name:'Projet de référence'}];
 const report=ctx.module.exports.inspectBackup(pack,{catalogProjects:known});
 assert.equal(report.summary.projects,2);
 assert.equal(report.issues.filter(x=>x.code==='orphan_project').length,1);
 assert.equal(report.issues.find(x=>x.code==='orphan_project').id,'a3');
 assert.equal(report.issues.some(x=>x.code==='cross_project_client'),false);
 assert.equal(JSON.stringify(pack),before,'Audit must not rewrite imported projects or local references');
 const unverified=ctx.module.exports.inspectBackup(pack);
 assert.equal(unverified.issues.some(x=>x.code==='orphan_project'),false,
  'When the catalog is unavailable, do not invent missing-project findings');
 const app=read('assets/command-center.js');
 assert.match(app,/const baseCatalog=ctx\.projects\.filter\(p=>p&&typeof p\.id==='string'&&!p\.id\.startsWith\('custom-'\)\)/);
 assert.match(app,/inspectBackup\(data,baseCatalog\.length\?\{catalogProjects:baseCatalog\}:\{\}\)/);
});

test('imported projects with repeated IDs are reported and do not silently overwrite others',()=>{
 const pack={
  hub:{custom:[{id:'core-project',name:'Duplicate ID from local device'}]},
  command:{actions:[],clients:[]}
 };
 const result=ctx.module.exports.inspectBackup(pack,{catalogProjects:[{id:'core-project',name:'Base project'}]});
 assert.ok(result.issues.some(x=>x.kind==='project'&&x.code==='duplicate_id'));
});

test('malformed personalized project catalog cannot disappear silently on restore',()=>{
 const imported={hub:{custom:{id:'custom-bad'}},command:{clients:[],actions:[]}};
 const report=ctx.module.exports.inspectBackup(imported,{catalogProjects:[{id:'public-project'}]});
 assert.ok(report.issues.some(x=>x.kind==='project'&&x.code==='malformed_collection'));
 assert.equal(report.counts.errors,1);
 const invalidList={hub:{custom:[null,{name:'missing project id'}]},command:{clients:[],actions:[]}};
 const check=ctx.module.exports.inspectBackup(invalidList,{catalogProjects:[{id:'public-project'}]});
 assert.ok(check.issues.some(x=>x.kind==='project'&&x.code==='missing_id'));
});

test('malformed custom projects are a non-overridable restoration blocker',()=>{
 const inspection=ctx.module.exports.inspectBackup({hub:{custom:[null,{id:'',name:'Invalid'}]},command:{actions:[],clients:[]}},{catalogProjects:[]});
 assert.equal(inspection.unrestorable,true);
 const missing=ctx.module.exports.inspectBackup({hub:{custom:{id:'bad'}},command:{actions:[],clients:[]}}, {catalogProjects:[]});
 assert.equal(missing.unrestorable,true);
 const good=ctx.module.exports.inspectBackup({hub:{custom:[{id:'custom-safe',name:'Safe name'}]},command:{actions:[],clients:[]}},{catalogProjects:[]});
 assert.equal(good.unrestorable,false);
 const legacy=ctx.module.exports.inspectBackup({command:{actions:[],clients:[]}});
 assert.equal(legacy.unrestorable,false);
 const code=read('assets/command-center.js');
 const backup=code.slice(code.indexOf('function backup(){'),code.indexOf('// Search only live, authorized device-local records.'));
 assert.match(backup,/integrity\.unrestorable\?'<div role="alert"/);
 assert.match(backup,/if\(staged\.integrity\.unrestorable\)/);
 assert.match(backup,/integrityConsent\.hidden=count===0\|\|integrity\.unrestorable/);
 assert.match(backup,/applyButton\.disabled=count>0\|\|integrity\.unrestorable/);
});
test('duplicate or catalog-shadowing custom IDs are blocked before restore',()=>{
 const f=id=>({hub:{custom:[{id,name:'Projet 1'},{id,name:'Projet 2'}]},command:{clients:[],actions:[]}});
 const duplicate=ctx.module.exports.inspectBackup(f('custom-1'),{catalogProjects:[{id:'reference'}]});
 assert.equal(duplicate.unrestorable,true);
 assert.ok(duplicate.issues.some(x=>x.code==='duplicate_id'&&x.kind==='project'));
 const catalog=ctx.module.exports.inspectBackup({
  hub:{custom:[{id:'reference',name:'Faux projet personnalisé'}]},
  command:{clients:[],actions:[]}
 },{catalogProjects:[{id:'reference',name:'Projet officiel'}]});
 assert.equal(catalog.unrestorable,true);
 assert.ok(catalog.issues.some(x=>x.code==='duplicate_id'));
 const valid=ctx.module.exports.inspectBackup({
  hub:{custom:[{id:'custom-2',name:'Projet valide'}]},
  command:{clients:[],actions:[]}
 },{catalogProjects:[{id:'reference'}]});
 assert.equal(valid.unrestorable,false);
});
test('legacy backup without Clients works, malformed backups are refused',()=>{
 const legacy=ctx.module.exports.inspectBackup({command:{actions:[{id:'t1',title:'Historical task',status:'todo'}]}});
 assert.equal(legacy.status,'clean');
 assert.throws(()=>ctx.module.exports.inspectBackup({command:null}),/invalide/);
 assert.throws(()=>ctx.module.exports.inspectBackup({}),/invalide/);
 const bad=ctx.module.exports.inspectBackup({command:{clients:{not:'array'},actions:[]}});
 assert.ok(bad.issues.some(x=>x.code==='malformed_collection'));
});

test('client associations detect missing, cross-project and missing project cases',()=>{
 const src=good();
 src.actions.push(
  {id:'a2',title:'Ancien client',clientId:'missing',status:'todo',project:'p1'},
  {id:'a3',title:'Mauvaise association',clientId:'c1',status:'todo',project:'p2'},
  {id:'a4',title:'Projet manquant',status:'todo',project:'deleted'}
 );
 src.clients.push({id:'c2',name:'Autre',project:'deleted',nextDue:''});
 const result=inspect(src),codes=result.issues.map(i=>i.code);
 for(const code of ['orphan_client','cross_project_client','orphan_project'])
  assert.ok(codes.includes(code),code);
 assert.equal(result.counts.errors,2,'The broken client links are errors');
 assert.ok(result.counts.warnings>=2,'Missing projects are warnings');
});

test('invalid dates, statuses and priorities require review',()=>{
 for(const d of ['2026-02-30','2026-13-04','2026-1-01','03/11/2026'])
  assert.equal(validDate(d),false,d);
 assert.equal(validDate('2028-02-29'),true);
 const src=good();
 src.clients[0].nextDue='2026-02-30';
 src.clients[0].status='stage-inconnu';
 src.actions[0].due='2026-13-01';
 src.actions[0].status='lost';
 src.actions[0].priority='URGENTE';
 const issues=inspect(src).issues;
 assert.equal(issues.filter(x=>x.code==='invalid_date').length,2);
 assert.ok(issues.some(x=>x.code==='unknown_status'&&x.kind==='client'));
 assert.ok(issues.some(x=>x.code==='unknown_status'&&x.kind==='task'));
 assert.ok(issues.some(x=>x.code==='unknown_priority'));
});

test('duplicate IDs, missing IDs and incomplete imported rows are not silently ignored',()=>{
 const src=good();
 src.projects.push({id:'p1',name:'doublon'});
 src.clients.push({...src.clients[0]}, {name:'sans identifiant'});
 src.actions.push({...src.actions[0]}, {title:'pas d’id'}, null);
 const result=inspect(src);
 assert.ok(result.issues.some(x=>x.code==='duplicate_id'&&x.kind==='project'));
 assert.ok(result.issues.some(x=>x.code==='duplicate_id'&&x.kind==='client'));
 assert.ok(result.issues.some(x=>x.code==='duplicate_id'&&x.kind==='task'));
 assert.ok(result.issues.some(x=>x.code==='missing_id'&&x.kind==='client'));
 assert.ok(result.issues.some(x=>x.code==='missing_id'&&x.kind==='task'));
 assert.ok(result.issues.some(x=>x.code==='malformed'&&x.kind==='task'));
});

test('raw malformed legacy collections are reported instead of silently normalized away',()=>{
 const result=inspect({projects:[{id:'p'}],clients:{broken:'not an array'},actions:'invalid shape'});
 assert.equal(result.counts.errors,2);
 assert.deepEqual(Array.from(result.issues,x=>x.code),['malformed_collection','malformed_collection']);
 const command=read('assets/command-center.js');
 const audit=command.slice(command.indexOf('function auditData(){'),command.indexOf('function localAlerts(',command.indexOf('function auditData(){')));
 assert.match(audit,/localStorage\.getItem\(KEY\)/);
 assert.match(audit,/Object\.hasOwn\(persisted,'clients'\)/);
 assert.match(audit,/Object\.hasOwn\(persisted,'actions'\)/);
 assert.ok(!audit.includes('localStorage.setItem('));
});

test('inspection never alters source records or returns private titles/names',()=>{
 const src=good(),before=JSON.stringify(src);
 const result=inspect(src);
 assert.equal(JSON.stringify(src),before);
 assert.equal(JSON.stringify(result).includes('Atelier confidentiel'),false);
 assert.equal(JSON.stringify(result).includes('Confidentiel : envoyer un devis'),false);
 assert.equal(result.summary.tasks,1);
 assert.ok(Object.isFrozen(result));
});

test('large imported data is counted entirely but display results are limited',()=>{
 const src={projects:[{id:'p'}],clients:[],actions:Array.from({length:135},(_,i)=>({id:'t'+i,title:'item '+i,status:'todo',due:'2026-02-30'}))};
 const result=inspect(src);
 assert.equal(result.counts.warnings,135);
 assert.equal(result.issues.length,120);
 assert.equal(result.omitted,15);
});

test('audit page is reachable from backup, security settings and home',()=>{
 const command=read('assets/command-center.js'),html=read('index.html'),sw=read('service-worker.js'),css=read('assets/control-data-audit.css');
 assert.ok(html.indexOf('assets/control-data-audit.js')<html.indexOf('assets/command-center.js'));
 assert.match(html,/href="#\/control\/audit">État des données<\/a>/);
 assert.match(html,/href="assets\/control-data-audit\.css"/);
 assert.match(command,/function auditData\(\)/);
 assert.match(command,/const pages=\{manager,team,clients,audit:auditData,/);
 assert.match(command,/Contrôler mes données/);
 assert.match(command,/Vérifier mes données/);
 assert.match(command,/report\.summary\.projects/);
 assert.match(command,/report\.counts\.errors/);
 assert.match(command,/issueLink\(row\)/);
 assert.match(command,/control\/clients\?client=/);
 assert.match(command,/control\/inbox\?task=/);
 assert.match(command,/data-act="rerun-audit"/);
 assert.match(css,/@media\(max-width:420px\)/);
 assert.match(sw,/control-shell-v\d+/);
 assert.equal((sw.match(/assets\/control-data-audit\.js/g)||[]).length,2);
 assert.equal((sw.match(/assets\/control-data-audit\.css/g)||[]).length,2);
 const cfg=JSON.parse(read('config/cloud.json'));
 assert.equal(cfg.enabled,false);
});

test('feature finder exposes local audit and clients without promising Cloud availability',()=>{
 const finder=read('assets/navigation-hub.js');
 assert.match(finder,/id:'data-audit',title:'Vérifier mes données'/);
 assert.match(finder,/personal:'#\/control\/audit',cloud:null/);
 assert.match(finder,/id:'clients',title:'Suivre mes clients'/);
 assert.match(finder,/personal:'#\/control\/clients',cloud:null/);
});

test('backup preview is read-only and requires consent when anomalies are detected',()=>{
 const command=read('assets/command-center.js');
 const backup=command.slice(command.indexOf('function backup(){'),command.indexOf('// Search only live, authorized device-local records.'));
 assert.match(backup,/id="import-integrity"/);
 assert.match(backup,/id="import-integrity-consent"/);
 assert.match(backup,/id="import-integrity-ack"/);
 assert.match(backup,/window\.CONTROL_DATA_AUDIT\?\.inspectBackup\(data,baseCatalog\.length\?\{catalogProjects:baseCatalog\}:\{\}\)/);
 assert.match(backup,/pending=\{data,original,integrity,expected,file,requiresIntegrityAcknowledgement:/);
 assert.match(backup,/if\(staged\.requiresIntegrityAcknowledgement&&!integrityAck\.checked\)/);
 assert.match(backup,/applyButton\.disabled=count>0/);
 assert.match(backup,/integrityAck\.checked=false/);
 assert.match(backup,/resetPreview\(\);/);
 assert.match(backup,/restore\.unchanged\(localStorage,staged\.original\)/);
 assert.ok(backup.indexOf('const integrity=window.CONTROL_DATA_AUDIT')<backup.indexOf('pending={data,original,integrity'));
 const css=read('assets/control-data-audit.css');
 assert.match(css,/\.control-import-consent\[hidden\]/);
 assert.match(css,/#main #import-apply:disabled/);
});

test('client audit links focus local records without exposing them elsewhere',()=>{
 const command=read('assets/command-center.js');
 const client=command.slice(command.indexOf('function clients(){'),command.indexOf('function team(){'));
 assert.match(client,/focusedClient=clientParams\.get\('client'\)/);
 assert.match(client,/control-client-highlight/);
 assert.match(client,/querySelector\('\.control-client-edit'\)/);
 const audit=command.slice(command.indexOf('function auditData(){'),command.indexOf('function localAlerts(',command.indexOf('function auditData(){')));
 assert.ok(!audit.includes('commitLocal('));
 assert.ok(!audit.includes('fetch('));
 assert.ok(!audit.includes('localStorage.setItem'));
});

 test('backup preflight detects out-of-order missions and missing goal tasks without modifying the file',()=>{
 const goal={id:'g1',project:'p',steps:[{criterion:'Première étape'},{criterion:'Seconde étape'}],taskLinks:[{index:0,taskId:'absent',approvalId:'local-g1-step-0'}]};
 const missions=['ChatGPT','Claude','Gemini','ChatGPT'].map((provider,i)=>({id:'m'+i,project:'p',provider,planId:'plan-a',goalPlanId:'g1',planStep:i+1,status:i===1?'done':'todo',result:i===1?'Rapport privé':'',evidenceApproved:false}));
 const data={command:{actions:[],clients:[],goalPlans:[goal],missions},hub:{},automations:{}};const before=JSON.stringify(data);
 const result=ctx.module.exports.inspectBackup(data,{catalogProjects:[{id:'p'}]});
 for(const code of ['goal_task_missing','mission_evidence','mission_order'])assert.ok(result.issues.some(x=>x.code===code),code);
 assert.equal(result.workflowSummary.plans,1);assert.equal(result.counts.errors,2);assert.equal(result.counts.warnings,1);assert.equal(result.status,'attention');assert.equal(JSON.stringify(data),before);assert.doesNotMatch(JSON.stringify(result),/Rapport privé/);
 });
 test('partial project catalog never invents missing workflow projects and standalone failure is supported',()=>{
 const result=ctx.module.exports.inspectBackup({command:{actions:[],missions:[{id:'m1',project:'not-in-file',status:'error'}],goalPlans:[{id:'g1',project:'not-in-file',steps:[{criterion:'a'},{criterion:'b'}]}]},hub:{}});
 assert.equal(result.counts.errors,0);assert.equal(result.counts.warnings,0);
 });

test('supported blocked/review tasks are not flagged as unknown, missing state is reported',()=>{
 const result=ctx.module.exports.inspect({actions:[{id:'blocked',title:'Blocked',status:'blocked'},{id:'review',title:'Review',status:'review'},{id:'missing',title:'Missing'}]});
 assert.equal(result.issues.filter(x=>x.code==='unknown_status').length,1);assert.equal(result.issues.find(x=>x.code==='unknown_status').id,'missing');
});

test('reserved project IDs cannot be restored even when structurally valid',()=>{
 for(const id of ['custom','projects','uxRecent','memo','__proto__','constructor','prototype','toString','hasOwnProperty']){
  const data={command:{actions:[],missions:[]},hub:{custom:[{id,name:'Synthetic'}]},automations:{}};
  assert.equal(ctx.module.exports.inspectBackup(data,{catalogProjects:[]}).unrestorable,true,id);
 }
});
