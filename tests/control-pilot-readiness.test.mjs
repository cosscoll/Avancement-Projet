import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const html=read('testeurs.html'),script=read('assets/control-test-pilot.js'),css=read('assets/control-test-pilot.css'),home=read('index.html'),sw=read('service-worker.js');
test('A participant finds ten real missions and a visible homepage entry without Cloud login',()=>{
 assert.match(home,/control-home-v6-pilot/);
 assert.match(home,/href="testeurs\.html"/);
 assert.equal((html.match(/class="pilot-task"/g)||[]).length,10);
 assert.equal((html.match(/data-pilot-blocked=/g)||[]).length,10);
 assert.equal((html.match(/value="not_attempted" checked/g)||[]).length,10);
 for(const path of ['index.html#/','index.html#/control/inbox/new','index.html#/control/clients','index.html#/control/search','index.html#/control/aistudio','index.html#/control/backup','index.html#/control/goals','index.html#/control/missions','index.html#/control/alerts','index.html#/control/reports','index.html#/automations/scenarios'])
  assert.ok(html.includes('href="'+path+'"'),'Missing real route: '+path);
 assert.doesNotMatch(html,/href="app\.html"/);
 assert.match(html,/fenêtre de navigation privée/);
 assert.match(html,/Ne saisissez aucun nom de client réel/);
 assert.match(html,/sans synchronisation Cloud/);
});
test('Pilot report has no remote transmission and its HTML uses strict static resource policy',()=>{
 assert.match(html,/connect-src 'none'/);
 assert.match(html,/script-src 'self'/);
 assert.match(html,/referrer" content="no-referrer"/);
 assert.match(html,/id="pilot-download"/);
 assert.doesNotMatch(script,/fetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage/);
 assert.match(script,/URL\.createObjectURL/);assert.match(script,/navigator\.serviceWorker\.register/);
 assert.match(css,/@media\(max-width:700px\)/);
 new Function(script);
});
test('Synthetic ChatGPT fixture is parsed by the actual Studio core without personal data',()=>{
 const fixture=JSON.parse(read('data/control-pilot-chatgpt.json'));
 const box={window:{},structuredClone};
 vm.runInNewContext(read('assets/control-ai-studio-core.js'),box);
 const rows=box.window.CONTROL_AI_STUDIO_CORE.parse('chatgpt',JSON.stringify(fixture),'control-test-conversations.json');
 assert.equal(rows.length,1);
 assert.equal(rows[0].messages.length,2);
 assert.match(rows[0].messages[0].content,/fictif/i);
 assert.ok(!JSON.stringify(fixture).includes('openai_api_key'));
});
test('Participant guide and synthetic archive are precached with versioned PWA assets',()=>{
 for(const asset of ['testeurs.html','assets/control-test-pilot.css','assets/control-test-pilot.js','data/control-pilot-chatgpt.json'])assert.ok(sw.includes("'./"+asset+"'"),asset);
 assert.ok(sw.includes('control-shell-v'+JSON.parse(read('config/release.json')).version+"'"));
 assert.ok(sw.includes('control-public-data-v'+JSON.parse(read('config/release.json')).version+"'"));
 assert.match(sw,/endsWith\('\.json'\)/);
});
test('Report exports only the intentional feedback fields and progress is reactive',async()=>{
 const handlers=new Map();
 const checks=['create-project','create-task','client-followup','search-task','approve-memory','backup','goal-tracking','ordered-missions','period-report','scenario-simulation'].map(id=>({
  dataset:{pilotCheck:id},checked:id==='create-project',addEventListener:(event,fn)=>handlers.set(id+event,fn)
 }));
 const nodes={
  '#pilot-progress':{textContent:''},
  '#pilot-device':{value:'android'},
  '#pilot-confusing':{value:'Le menu de recherche'},
  '#pilot-bug':{value:'Aucun'},
  '#pilot-useful':{value:'Tâches'},
  '#pilot-download':{addEventListener:(event,fn)=>handlers.set('download',fn)},
  '#pilot-status':{textContent:''},
  'input[name="pilot-rating"]:checked':{value:'4'}
 };
 let linkClicks=0,downloads=0,output;
 const fakeLink={click:()=>{linkClicks++},remove:()=>{}};
 const blocked={checked:false,addEventListener:(event,fn)=>handlers.set('blockedchange',fn)};
 nodes['#pilot-outcomes']={textContent:''};
 nodes['[data-pilot-blocked="create-task"]']=blocked;
 const root={dataset:{pilotRelease:JSON.parse(read('config/release.json')).version},querySelectorAll:selector=>selector==='[data-pilot-check]'?checks:[blocked],querySelector:key=>nodes[key]||null};
 const document={querySelector:()=>root,body:{appendChild:()=>{}},createElement:()=>fakeLink};
 const URLMock={createObjectURL:blob=>{output=blob;downloads++;return'blob:pilot'},revokeObjectURL:()=>{}};
 const window={};
 vm.runInNewContext(script,{document,window,URL:URLMock,Blob,setTimeout:fn=>fn(),Date});
 assert.equal(nodes['#pilot-progress'].textContent,'1 / 10');
 const report=JSON.parse(JSON.stringify(window.CONTROL_PILOT_REPORT.collect()));
 assert.equal(report.steps.length,10);
 assert.equal(report.guide_version,JSON.parse(read('config/release.json')).version);
 assert.deepEqual(report.measurements,{});assert.equal(report.priority_observed,false);
 const second=JSON.parse(JSON.stringify(report));second.date='2035-01-01T10:00:00Z';second.steps[0].terminee=false;second.steps[0].statut='blocked';second.answers.blocages='Contenu privé non agrégé';
 const bad=JSON.parse(JSON.stringify(second));bad.steps[0].terminee=true;
 const summary=window.CONTROL_PILOT_REPORT.summarize([report,report,second,bad]);
 assert.equal(summary.reports,2);assert.equal(summary.duplicates,1);assert.equal(summary.invalid,1);
 const other=JSON.parse(JSON.stringify(second));other.device='iphone';other.guide_version='145';
 const cohort=window.CONTROL_PILOT_REPORT.summarize([report,other,other,bad],{device:'iphone',version:'145'});
 assert.equal(cohort.reports,1);assert.equal(cohort.totalReports,2);assert.equal(cohort.duplicates,1);assert.equal(cohort.invalid,1);
 assert.equal(cohort.rows.find(x=>x.mission==='create-project').blockedRate,1);
 assert.equal(cohort.meanEase,4);assert.equal(cohort.devices.length,2);
 const empty=window.CONTROL_PILOT_REPORT.summarize([report,other],{device:'iphone',version:report.guide_version});
 assert.equal(empty.reports,0);assert.equal(empty.meanEase,null);assert.ok(empty.rows.every(x=>x.blockedRate===null));
 assert.doesNotMatch(JSON.stringify(cohort),/Contenu privé/);
 const fast=JSON.parse(JSON.stringify(report));fast.measurements={project:119};
 const slow=JSON.parse(JSON.stringify(fast));slow.date='2035-02-01T10:00:00Z';slow.measurements.project=120;
 const invalid=JSON.parse(JSON.stringify(fast));invalid.measurements={task:20};
 const timed=window.CONTROL_PILOT_REPORT.summarize([fast,slow,invalid,report]);
 assert.equal(timed.invalid,1);assert.equal(timed.reports,3);assert.equal(timed.attemptedReports,3);assert.equal(timed.coveredMissions,1);assert.equal(timed.fullReports,0);
 const projectTiming=timed.timings.find(t=>t.id==='project');assert.equal(projectTiming.samples,2);assert.equal(projectTiming.median,119.5);assert.equal(projectTiming.withinTarget,1);
 assert.equal(timed.timings.find(t=>t.id==='search').median,null);
 for(const measurements of [{project:0},{project:3601},{project:2.5},{project:'10'},{private:'do not include'},{priorities:12}]){
  const invalid=window.CONTROL_PILOT_REPORT.summarize([{...report,measurements}]);assert.equal(invalid.invalid,1);
 }
 const priority=window.CONTROL_PILOT_REPORT.summarize([{...report,priority_observed:true,measurements:{priorities:12}}]);
 assert.equal(priority.timings.find(t=>t.id==='priorities').withinTarget,1);
 const first=window.CONTROL_PILOT_REPORT.summarize([{...report,measurements:{first_value:100}}]);assert.equal(first.invalid,1);
 nodes['#pilot-time-project']={value:'50'};assert.equal(window.CONTROL_PILOT_REPORT.collect().measurements.project,50);
 nodes['#pilot-time-task']={value:'30'};assert.throws(()=>window.CONTROL_PILOT_REPORT.collect(),/exercice réussi/);
 handlers.get('download')();assert.equal(downloads,0);assert.match(nodes['#pilot-status'].textContent,/exercice réussi/);
 delete nodes['#pilot-time-task'];delete nodes['#pilot-time-project'];
 assert.equal(summary.rows[0].mission,'create-project');assert.equal(summary.rows[0].blockedRate,0.5);assert.equal(summary.rows.find(x=>x.mission==='create-task').blockedRate,null);
 assert.doesNotMatch(JSON.stringify(summary),/Contenu privé|Le menu de recherche/);
 const legacy=JSON.parse(JSON.stringify(report));delete legacy.guide_version;legacy.steps.forEach(x=>delete x.statut);assert.equal(window.CONTROL_PILOT_REPORT.summarize([legacy]).versions[0][0],'non précisée');
 assert.equal(report.steps[0].statut,'success');
 assert.equal(report.steps[1].statut,'not_attempted');
 blocked.checked=true;handlers.get('blockedchange')();
 assert.match(nodes['#pilot-outcomes'].textContent,/1 bloquée/);
 assert.equal(window.CONTROL_PILOT_REPORT.collect().steps[1].statut,'blocked');
 blocked.checked=false;
 assert.equal(report.steps.filter(x=>x.terminee).length,1);
 assert.equal(report.ease,4);
 assert.equal(report.device,'android');
 assert.equal(report.answers.blocages,'Aucun');
 assert.ok(!JSON.stringify(report).includes('localStorage'));
 checks[1].checked=true;handlers.get('create-taskchange')();
 assert.equal(nodes['#pilot-progress'].textContent,'2 / 10');
 handlers.get('download')();
 assert.equal(linkClicks,1);assert.equal(downloads,1);
 assert.equal(JSON.parse(await output.text()).steps.filter(x=>x.terminee).length,2);
 assert.match(nodes['#pilot-status'].textContent,/Aucune donnée n’a été envoyée/);
});

test('CONTROL 27 : plan local relu, sans Codex et aperçu exact avant partage',()=>{
 const source=read('assets/command-center.js');
 const start=source.indexOf('function missionShareText('),end=source.indexOf('function missions(',start);
 assert.ok(start>=0&&end>start);
 const {delegationDraft,missionShareText}=new Function(source.slice(start,end)+';return {delegationDraft,missionShareText}')();
 const rows=delegationDraft('Audit','Vérifier le projet','projet-a','src','Aucun coût');
 assert.equal(rows.length,4);
 assert.deepEqual(rows.map(r=>r.provider),['ChatGPT','Claude','Gemini','ChatGPT']);
 assert.ok(rows.every(r=>r.project==='projet-a'&&r.status==='todo'&&!r.result));
 assert.match(missionShareText(rows[2],'Projet A','Aucun coût'),/Périmètre : src/);
 assert.ok(rows.every(r=>!('id' in r)));
 assert.match(source,/JSON\.stringify\(current\)!==approvedDraft/);
 assert.match(source,/data-mission-share-consent/);
 assert.match(source,/!details\?\.open/);
 const multi=read('assets/multi-ai-command.js');
 assert.match(multi,/shareApproved\(cp,m\)/);
 assert.match(multi,/shareApproved\(send,m\)/);
 assert.match(multi,/projectId:capturedProject/);
 new Function(source);new Function(multi);
});

test('CONTROL 28 : état des huit conditions Cloud strict, sans activation',()=>{
 const source=read('assets/command-center.js'),start=source.indexOf('const CLOUD_LAUNCH_LABELS='),end=source.indexOf('function team(){',start);
 const readiness=new Function(source.slice(start,end)+';return cloudReadiness')();
 const config=JSON.parse(read('config/cloud.json'));
 const state=readiness(config);
 assert.equal(state.rows.length,8);
 assert.equal(state.count,0);
 assert.equal(state.enabled,false);
 assert.equal(readiness(null),null);
 assert.equal(readiness({enabled:false,launchChecks:{}}),null);
 assert.equal(readiness({...config,launchChecks:{...config.launchChecks,launchApproved:'true'}}),null);
 assert.equal(readiness({...config,enabled:'false'}),null);
 assert.equal(readiness({...config,launchChecks:{...config.launchChecks,launchApproved:true}}).enabled,false);
 assert.match(source,/credentials:'omit'/);
 assert.match(source,/!target\.isConnected/);
});

test('CONTROL 29 : Cloud fail closed et état indisponible explicite',()=>{
 const source=read('assets/cloud-app.js');
 const begin=source.indexOf('function safeClientConfig('),end=source.indexOf('async function boot()',begin);
 const root={innerHTML:''};
 const {safeClientConfig,showCloudReadiness}=new Function('byId','H',source.slice(begin,end)+';return {safeClientConfig,showCloudReadiness}')(()=>root,String);
 const launchChecks=Object.fromEntries(Object.keys(JSON.parse(read('config/cloud.json')).launchChecks).map(k=>[k,true]));
 const valid={enabled:true,independentProjectConfirmed:true,controlProjectRef:'rvrmjjtdedidjnrkdery',supabaseUrl:'https://rvrmjjtdedidjnrkdery.supabase.co',supabasePublishableKey:'sb_publishable_synthetic_test_only',launchChecks};
 assert.equal(safeClientConfig(valid),true);
 assert.equal(safeClientConfig({...valid,lastObservedBackendStatus:{value:'ACTIVE_HEALTHY',databaseRead:'unavailable'}}),false);
 assert.equal(safeClientConfig({...valid,lastObservedBackendStatus:{value:'INACTIVE'}}),false);
 assert.equal(safeClientConfig({...valid,lastObservedBackendStatus:{value:'PAUSED'}}),false);
 assert.equal(safeClientConfig({...valid,launchChecks:Object.create(launchChecks)}),false);
 assert.equal(safeClientConfig({...valid,launchChecks:{...launchChecks,launchApproved:'true'}}),false);
 assert.equal(safeClientConfig({...valid,supabasePublishableKey:'sb_secret_synthetic'}),false);
 showCloudReadiness(undefined);assert.match(root.innerHTML,/État des comptes non vérifiable/);
 showCloudReadiness({...valid,launchChecks:{}});assert.match(root.innerHTML,/non vérifiable/);
 showCloudReadiness(JSON.parse(read('config/cloud.json')));assert.match(root.innerHTML,/0 \/ 8 contrôles/);assert.match(root.innerHTML,/Connexions bloquées/);
 assert.match(source,/if\(!document.hidden&&authUser\)verifiedSession\(\)/);
 assert.match(source,/!client\|\|!cloudConfig\|\|!safeClientConfig\(cloudConfig\)/);
 assert.match(source,/!r\.data\.user\.id\.trim\(\)/);
});

test('CONTROL 32 : références documentaires, partage explicite et sauvegarde',()=>{
 const source=read('assets/command-center.js'),start=source.indexOf('function resourceKind('),end=source.indexOf('function library(){',start);
 const safe=v=>{try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
 const {resourceKind,resourceURL,resourceDraft}=new Function('safe',source.slice(start,end)+';return {resourceKind,resourceURL,resourceDraft}')(safe);
 assert.equal(resourceKind('https://drive.google.com/file/d/abc'),'Google Drive');
 assert.equal(resourceKind('https://docs.google.com/document/d/abc'),'Google Drive');
 assert.equal(resourceKind('https://drive.google.com.example.org/'),'Lien web');
 assert.equal(resourceURL('https://drive.google.com/a?resourcekey=abc'),'');
 assert.equal(resourceURL('https://example.org/#access_token=abc'),'');
 assert.ok(resourceURL('https://docs.google.com/document/d/abc/edit'));
 assert.match(resourceDraft([{label:'Doc',url:'https://docs.google.com/a'}],'A'),/pas des documents lus/);
 assert.match(source,/!\$\('#resource-brief-consent'\)\.checked/);
 const box={window:{}};vm.runInNewContext(read('assets/control-backup-review.js'),box);
 const review=box.window.CONTROL_BACKUP_REVIEW.compare({command:{resources:[]},hub:{},automations:{}},{command:{resources:[{id:'a'}]},hub:{},automations:{}});
 assert.equal(review.changes.find(x=>x.key==='resources').removed,1);
 const added=box.window.CONTROL_BACKUP_REVIEW.compare({command:{resources:[{id:'a'}]},hub:{},automations:{}},{command:{resources:[]},hub:{},automations:{}});
 assert.equal(added.changes.find(x=>x.key==='resources').added,1);
});

test('CONTROL 33 : extraits documentaires approuvés et cloisonnés par projet',()=>{
 const holder={};new Function('window',read('assets/control-ai-studio-core.js'))(holder);
 const core=holder.CONTROL_AI_STUDIO_CORE,state=core.empty();
 const sample={title:'Conditions',content:'Jalon de validation',projectId:'project-a',documentSource:'Cahier v2 p. 3',documentApproved:true};
 const m=core.memory(state,sample);state.memories.push(m);
 assert.equal(m.documentSource,sample.documentSource);
 assert.throws(()=>core.memory(state,{...sample,documentApproved:false}));
 assert.throws(()=>core.memory(state,{...sample,projectId:'general'}));
 assert.throws(()=>core.memory(state,{...sample,content:'x'.repeat(1601)}));
 assert.throws(()=>core.editMemory(state,m.id,{title:m.title,content:'Corrigé'}));
 const a=core.agent(state,{name:'A',instructions:'Aide',projectId:'project-a',memoryIds:[m.id]});state.agents.push(a);
 assert.match(core.context(state,a),/Cahier v2 p\. 3/);
 assert.doesNotMatch(core.context(state,{...a,projectId:'project-b'}),/Cahier v2/);
 assert.equal(core.validateBackupState(state),state);
 assert.throws(()=>core.validateBackupState({...state,memories:[{...m,documentApproved:false}]}));
 assert.doesNotMatch(core.context({...state,memories:[{...m,documentApproved:false}]},a),/Cahier v2/);
});

test('CONTROL 34 : contexte lexical limité, pertinent et cloisonné',()=>{
 const holder={};new Function('window',read('assets/control-ai-studio-core.js'))(holder);
 const core=holder.CONTROL_AI_STUDIO_CORE,state=core.empty();
 const mem=(title,content,projectId='a')=>core.memory(state,{title,content,projectId});
 state.memories=[mem('Budget','Dépenses '+ 'x'.repeat(180)),mem('Communication','Publications '+ 'x'.repeat(180)),mem('Sécurité','Permissions et révocation'),mem('Secret','Autre projet','b')];
 const agent=core.agent(state,{name:'A',instructions:'Aide',projectId:'a',memoryIds:state.memories.map(m=>m.id)});
 const report=core.contextReport(state,agent,'permissions securite');
 assert.equal(report.includedMemories[0].title,'Sécurité');
 assert.equal(core.contextReport(state,agent).includedMemories[0].title,'Budget');
 assert.equal(report.includedMemories.length,report.memoriesIncluded);
 assert.doesNotMatch(report.text,/Autre projet/);
 assert.ok(report.text.length<=1800);
 const long=mem('Long','x'.repeat(500)+' extraordinaire '+ 'x'.repeat(200));state.memories.push(long);
 assert.match(core.contextReport(state,{...agent,memoryIds:[long.id]},'extraordinaire').text,/extraordinaire/);
});

test('CONTROL 35 : plan ordonné avec preuves et validation humaine',()=>{
 const source=read('assets/command-center.js'),start=source.indexOf('function missionPlanState('),end=source.indexOf('function missions(',start);
 const {missionPlanState,missionStepAllowed,missionUpdateError}=new Function(source.slice(start,end)+';return {missionPlanState,missionStepAllowed,missionUpdateError}')();
 const rows=[1,2,3,4].map(i=>({id:'m'+i,project:'p',planId:'plan',planStep:i,status:'todo',result:'',evidence:'',evidenceApproved:false}));
 assert.equal(missionStepAllowed(rows[0],rows),true);
 assert.equal(missionStepAllowed(rows[1],rows),false);
 assert.ok(missionUpdateError(rows[0],rows,'done','résultat','',true));
 assert.ok(missionUpdateError(rows[0],rows,'done','résultat','preuve',false));
 assert.equal(missionUpdateError(rows[0],rows,'done','résultat','preuve',true),'');
 Object.assign(rows[0],{status:'done',result:'résultat',evidence:'preuve',evidenceApproved:true});
 assert.equal(missionPlanState(rows,'plan').verified,1);
 assert.equal(missionStepAllowed(rows[1],rows),true);
 rows[1].status='doing';
 assert.ok(missionUpdateError(rows[0],rows,'todo','','',false));
 assert.equal(missionPlanState(rows.slice(0,3),'plan').valid,false);
});

test('CONTROL 36 : transmission des seuls résultats sélectionnés et objectifs liés',()=>{
 const source=read('assets/command-center.js'),start=source.indexOf('function missionShareText('),end=source.indexOf('function missions(',start);
 const {missionHandoffCandidates,missionHandoffText,objectiveMissionInput}=new Function(source.slice(start,end)+';return {missionHandoffCandidates,missionHandoffText,objectiveMissionInput}')();
 const rows=[1,2,3,4].map(i=>({id:'m'+i,project:'p',planId:'plan',planStep:i,status:i<3?'done':'todo',result:i<3?'result-'+i:'',evidence:i<3?'proof-'+i:'',evidenceApproved:i<3,provider:'ChatGPT',title:'Mission '+i,instruction:'Task'}));
 assert.equal(missionHandoffCandidates(rows[2],rows).length,2);
 assert.doesNotMatch(missionHandoffText(rows[2],'P','R',rows),/result-1/);
 const selected=missionHandoffText(rows[2],'P','R',rows,['m1']);
 assert.match(selected,/result-1/);assert.match(selected,/proof-1/);assert.doesNotMatch(selected,/result-2/);
 assert.throws(()=>missionHandoffText(rows[2],'P','R',rows,['m3']));
 assert.equal(missionHandoffCandidates(rows[3],rows).length,0);
 assert.match(objectiveMissionInput({goal:'Objectif',project:'p',steps:[{title:'A',criterion:'test A'},{title:'B',criterion:'test B'}]}).instruction,/test B/);
 assert.match(source,/exact!==output\.textContent/);
});

test('CONTROL 37 : bilan objectif indépendant des reçus et missions',()=>{
 const source=read('assets/command-center.js'),a=source.indexOf('function missionPlanState('),b=source.indexOf('function missions(',a),d=source.indexOf('function goalTaskState('),e=source.indexOf('function goals(){',d);
 const {goalProgress,goalCriterionReview,goalReportText}=new Function(source.slice(a,b)+source.slice(d,e)+';return {goalProgress,goalCriterionReview,goalReportText}')();
 const plan={id:'goal12345',project:'p',goal:'Tester',steps:[{title:'A',criterion:'A ok'},{title:'B',criterion:'B ok'}]};
 const rows=[1,2,3,4].map(i=>({id:'m'+i,project:'p',planId:'plan',goalPlanId:plan.id,planStep:i,status:'done',result:'r'+i,evidence:'e'+i,evidenceApproved:true,provider:'ChatGPT',title:'M'+i}));
 const receipt={id:'receipt',approval_id:'local-goal12345-step-0',project:'p',type:'create_action',scope:'local',outcome:'saved'};
 let progress=goalProgress(plan,rows,[receipt]);
 assert.equal(progress.missionVerified,4);assert.equal(progress.taskReceipts,1);assert.equal(progress.verified,0);
 assert.throws(()=>goalCriterionReview(plan,0,'preuve',false));
 plan.criteriaReviews=[goalCriterionReview(plan,0,'preuve',true)];
 progress=goalProgress(plan,rows,[receipt]);assert.equal(progress.verified,1);assert.equal(progress.criteriaComplete,false);
 assert.equal(goalProgress(plan,rows.slice(0,3),[]).invalidGroups,1);
 assert.match(goalReportText(plan,progress,'P'),/pas l’exécution des tâches/);
});

test('CONTROL 38 : état des tâches liées par identifiant durable',()=>{
 const source=read('assets/command-center.js'),a=source.indexOf('function missionPlanState('),b=source.indexOf('function missions(',a),d=source.indexOf('function goalTaskState('),e=source.indexOf('function goals(){',d);
 const {goalProgress}=new Function(source.slice(a,b)+source.slice(d,e)+';return {goalProgress}')();
 const plan={id:'goal12345',project:'p',goal:'Tester',steps:[{title:'A',criterion:'A ok'}],taskLinks:[{index:0,taskId:'t1',approvalId:'local-goal12345-step-0'}]};
 const task={id:'t1',project:'p',status:'todo',goalApprovalId:'local-goal12345-step-0'};
 assert.equal(goalProgress(plan,[],[],[task]).tasksOpen,1);
 assert.equal(goalProgress(plan,[],[],[{...task,status:'done'}]).tasksDone,1);
 assert.equal(goalProgress(plan,[],[],[{...task,status:'cancelled'}]).tasksCancelled,1);
 assert.equal(goalProgress(plan,[],[],[]).criteria[0].state,'missing');
 assert.equal(goalProgress(plan,[],[],[{...task,project:'q'}]).criteria[0].state,'conflict');
 assert.equal(goalProgress(plan,[],[],[task,task]).criteria[0].state,'conflict');
 assert.equal(goalProgress(plan,[],[],[{...task,status:'done'}]).verified,0);
 assert.equal(goalProgress({...plan,taskLinks:[]},[],[],[{...task,goalApprovalId:undefined,title:'A'}]).criteria[0].state,'none');
});

test('CONTROL 39 : rapports locaux datés et périmètre projet',()=>{
 const source=read('assets/command-center.js'),a=source.indexOf('function reportDay('),b=source.indexOf('function reports(){',a),d=source.indexOf('function missionPlanState('),e=source.indexOf('function missions(',d),g=source.indexOf('function goalTaskState('),j=source.indexOf('function goals(){',g);
 const {buildPeriodReport,reportDateValid}=new Function(source.slice(a,b)+source.slice(d,e)+source.slice(g,j)+';return {buildPeriodReport,reportDateValid}')();
 const frame={};new Function('window',read('assets/control-operator-core.js'))(frame);const facts=frame.CONTROL_OPERATOR_CORE.managerMissionFacts;
 const now=new Date(2026,10,30,12),today=new Date(2026,10,30,9).toISOString(),yesterday=new Date(2026,10,29,9).toISOString(),future=new Date(2026,10,30,14).toISOString();
 const state={actions:[{project:'a',title:'Retard',status:'todo',at:yesterday,due:'2026-11-29'},{project:'a',title:'Clôture',status:'done',closedAt:today},{project:'a',title:'Future',status:'todo',at:future},{project:'b',title:'Privé B',status:'todo',at:today}]};
 const projects=[{id:'a',name:'A'},{id:'b',name:'B'}];
 const daily=buildPeriodReport(state,projects,'a',1,now,facts),weekly=buildPeriodReport(state,projects,'a',7,now,facts);
 assert.equal(daily.activity[0].count,0);assert.equal(weekly.activity[0].count,1);
 assert.equal(daily.activity[1].count,1);assert.equal(daily.overdue,1);
 assert.equal(weekly.from,'2026-11-24');assert.doesNotMatch(daily.text,/Privé B/);
 assert.equal(reportDateValid('2026-02-30'),false);
});

test('CONTROL 40 : version chargée et marqueur public sans fausse certification',()=>{
 const source=read('assets/command-center.js'),start=source.indexOf('function releaseState('),end=source.indexOf('function settings(){',start);
 const releaseState=new Function(source.slice(start,end)+';return releaseState')();
 const marker=JSON.parse(read('config/release.json'));
 assert.match(marker.version,/^\d+$/);
 assert.ok(source.includes("const CONTROL_RELEASE='"+marker.version+"'"));
 assert.match(releaseState(marker.version,marker),/correspond/);
 assert.match(releaseState(String(Number(marker.version)-1),marker),/plus récente/);
 assert.match(releaseState(String(Number(marker.version)+1),marker),/plus ancien/);
 assert.match(releaseState('132',{schema:1,version:132}),/non vérifiable/);
 assert.match(source,/cache:'no-store',credentials:'omit',signal:abort.signal/);
 assert.match(sw,/path\.startsWith\('config\/'\)/);
 assert.match(source,/end\.setDate\(end\.getDate\(\)\+6\)/);
});

test('CONTROL 41 : alertes locales exclusives et rappels sur consentement appareil',()=>{
 const source=read('assets/command-center.js'),a=source.indexOf('function localAlerts('),b=source.indexOf('function readDeviceNotifications(',a),d=source.indexOf('function reportDay('),e=source.indexOf('function buildPeriodReport(',d);
 const {localAlerts,notificationDecision}=new Function(source.slice(d,e)+source.slice(a,b)+';return {localAlerts,notificationDecision}')();
 const today='2026-11-30',data=localAlerts({actions:[{title:'Retard',status:'todo',due:'2026-11-29',priority:'Critique'},{title:'Jour',status:'doing',due:today},{title:'Critique',status:'todo',priority:'Critique'},{title:'Done',status:'done',due:'2026-11-29'}],missions:[{title:'Vérifier',status:'review'}]},today);
 assert.deepEqual(data.counts,{overdue:1,today:1,critical:1,review:1});
 const order=localAlerts({actions:[{title:'Sans date',status:'blocked',priority:'Critique',due:''},{title:'Datée',status:'todo',priority:'Critique',due:'2026-12-01'}]},today);
 assert.deepEqual(order.items.map(x=>x.title),['Datée','Sans date']);
 assert.equal(notificationDecision(null,'granted',1,today,null),false);
 assert.equal(notificationDecision('enabled','denied',1,today,null),false);
 assert.equal(notificationDecision('enabled','granted',1,today,today),false);
 assert.equal(notificationDecision('enabled','granted',1,today,null),true);
 assert.doesNotMatch(source,/if\(db\.notifications&&/);
 assert.match(source,/generation!==permissionGeneration/);
});

test('CONTROL 42 : simulation locale limitée au projet, jamais exécutée',()=>{
 const source=read('assets/automations-hub.js'),a=source.indexOf('const SCENARIO_CONDITIONS'),b=source.indexOf('function scenarioRows()',a);
 const {scenarioDraft,scenarioSimulation}=new Function(source.slice(a,b)+';return {scenarioDraft,scenarioSimulation}')();
 const projects=[{id:'a'},{id:'b'}],input={title:'Retards',project:'a',condition:'overdue',threshold:2},now=new Date(2026,10,30,12);
 const state={actions:[{title:'A',project:'a',status:'todo',due:'2026-11-29'},{title:'B',project:'b',status:'todo',due:'2026-11-29'},{title:'Done',project:'a',status:'done',due:'2026-11-29'}],missions:[]};
 const result=scenarioSimulation(input,state,projects,now);
 assert.equal(result.count,1);assert.equal(result.matched,false);assert.equal(result.executed,false);assert.equal(result.external,false);assert.equal(result.cost,0);
 assert.equal(scenarioSimulation({...input,threshold:1},state,projects,now).matched,true);
 assert.throws(()=>scenarioDraft({...input,project:'z'},projects));
 assert.throws(()=>scenarioDraft({...input,threshold:0},projects));
 assert.throws(()=>scenarioSimulation(input,{},projects,now));
 assert.ok(source.indexOf('return scenarios(ctx)')<source.indexOf('await ensure()'));
});

test('CONTROL 43 : consentement masqué et validation stricte des scénarios restaurés',()=>{
 const source=read('assets/command-center.js'),a=source.indexOf('function validateBackupData('),b=source.indexOf('\nfunction ',a+10);
 const validate=new Function('window',source.slice(a,b)+';return validateBackupData')({});
 const scenario={id:'s1',title:'Test',project:'a',condition:'overdue',threshold:1,mode:'simulation-only',action:'preview-local-summary'};
 const backup={command:{actions:[],missions:[]},hub:{},automations:{scenarios:[scenario]}};
 assert.equal(validate(backup),true);
 assert.equal(validate({...backup,automations:{scenarios:[null]}}),false);
 assert.equal(validate({...backup,automations:{scenarios:[{...scenario,mode:'active'}]}}),false);
 assert.equal(validate({...backup,automations:{scenarios:[scenario,scenario]}}),false);
 assert.equal(validate({...backup,automations:{scenarioHistory:[{...scenario,at:'2026-11-30T12:00:00Z',count:0,matched:true}]}}),false);
 assert.match(read('assets/control-ai-studio.css'),/\.as-consent\[hidden\][^{]*\{display:none!important\}/);
});

test('CONTROL 44 : diagnostic des plans et collections locales protégées',()=>{
 const source=read('assets/command-center.js'),a=source.indexOf('function goalRecordShape('),b=source.indexOf('function storage(){',a);
 const shape=new Function(source.slice(a,b)+';return commandShapeIssues')();
 assert.deepEqual(shape({actions:[]}),[]);
 assert.deepEqual(shape({missions:{},actions:[null]}),['actions','missions']);
 const holder={};new Function('window',read('assets/control-data-audit.js'))(holder);
 const inspect=holder.CONTROL_DATA_AUDIT.inspectWorkflow;
 const g={id:'goal12345',project:'p',steps:[{criterion:'A'},{criterion:'B'}],taskLinks:[{index:0,taskId:'t',approvalId:'local-goal12345-step-0'}]};
 const m=[1,2,3,4].map(i=>({id:'m'+i,planId:'plan',planStep:i,goalPlanId:g.id,project:'p',status:'todo'}));
 const fixture={projects:[{id:'p'}],actions:[{id:'t',project:'p'}],missions:m,goalPlans:[g]};
 assert.equal(inspect(fixture).counts.errors,0);
 assert.ok(inspect({...fixture,actions:[]}).issues.some(x=>x.code==='goal_task_missing'));
 assert.ok(inspect({...fixture,missions:m.slice(0,3)}).issues.some(x=>x.code==='plan_structure'));
 assert.ok(inspect({...fixture,missions:m.map((x,i)=>i===1?{...x,status:'doing'}:x)}).issues.some(x=>x.code==='mission_order'));
});

 test('CONTROL 46 : structures imbriquées invalides refusées avant restauration',()=>{
 const source=read('assets/command-center.js'),a=source.indexOf('function goalRecordShape('),b=source.indexOf('function storage(){',a),c=source.indexOf('function validateBackupData('),d=source.indexOf('\nfunction ',c+10);
 const shape=new Function(source.slice(a,b)+';return commandShapeIssues')(),validate=new Function('window',source.slice(c,d)+';return validateBackupData')({});
 const g={id:'goal-1',project:'p',steps:[{title:'A',criterion:'A ok',source:'local'},{title:'B',criterion:'B ok',source:'local'}]};
 const wrap=goal=>({command:{actions:[],missions:[],goalPlans:[goal]},hub:{},automations:{}});
 assert.deepEqual(shape(wrap(g).command),[]);assert.equal(validate(wrap(g)),true);
 for(const invalid of [{...g,steps:null},{...g,steps:[null,g.steps[1]]},{...g,id:3},{...g,taskLinks:[null]},{...g,criteriaReviews:{}}]){assert.deepEqual(shape(wrap(invalid).command),['goalPlans']);assert.equal(validate(wrap(invalid)),false)}
 assert.equal(validate({...wrap(g),command:{...wrap(g).command,operatorAudit:[null]}}),false);
 });

 test('pilot organizer uses local file selection and distinguishes guide version from app verification',()=>{
 const version=JSON.parse(read('config/release.json')).version;
 assert.match(html,new RegExp('data-pilot-release="'+version+'"'));
 assert.match(html,/id="pilot-review-files"[^>]+multiple/);
 assert.match(html,/id="pilot-review-version"/);assert.match(html,/id="pilot-review-device"/);
 assert.match(html,/les rapports, pas les personnes/);
 assert.match(script,/files.length>50/);assert.match(script,/file.size>128000/);assert.match(script,/run!==generation/);
 assert.match(script,/cell.textContent=String\(value\)/);
 assert.doesNotMatch(script,/fetch\s*\(|localStorage|sessionStorage|sendBeacon/);
 });

test('CONTROL 76 : report separates present mission status from retained dated states and preserves privacy',()=>{
 const source=read('assets/command-center.js'),a=source.indexOf('function reportDay('),b=source.indexOf('function reports(){',a),d=source.indexOf('function missionPlanState('),e=source.indexOf('function missions(',d),g=source.indexOf('function goalTaskState('),j=source.indexOf('function goals(){',g);
 const {buildPeriodReport}=new Function(source.slice(a,b)+source.slice(d,e)+source.slice(g,j)+';return {buildPeriodReport}')();
 const frame={};new Function('window',read('assets/control-operator-core.js'))(frame);const facts=frame.CONTROL_OPERATOR_CORE.managerMissionFacts;
 const now=new Date(2026,11,4,12),today=new Date(2026,11,4,9).toISOString(),yesterday=new Date(2026,11,3,9).toISOString(),future=new Date(2026,11,4,14).toISOString();
 const entry=(status,at,source='missions',approved=false)=>({status,at,source,approved,truncated:false,result:'PRIVATE-RESULT',proof:'PRIVATE-PROOF'});
 const state={missions:[{id:'one',project:'a',title:'Incident actuel',status:'error',result:'PRIVATE',missionHistory:{entries:[entry('error',today,'baseline'),entry('error',yesterday),entry('error',future)],omitted:2}},{id:'two',project:'a',title:'Preuve absente',status:'review',result:'PRIVATE'},{id:'three',project:'a',title:'Plan validé',status:'done',planId:'p',result:'PRIVATE',evidence:'PRIVATE',evidenceApproved:true,missionHistory:{entries:[entry('done',today,'missions',true)],omitted:0}},{id:'four',project:'a',title:'Historique illisible',status:'todo',missionHistory:{entries:[null],omitted:0}},{id:'other',project:'b',title:'PRIVATE-OTHER',status:'error'}]};
 const projects=[{id:'a',name:'A'},{id:'b',name:'B'}];
 const daily=buildPeriodReport(state,projects,'a',1,now,facts),weekly=buildPeriodReport(state,projects,'a',7,now,facts);
 assert.equal(daily.failed,1);assert.equal(daily.incomplete,1);assert.equal(daily.datedFailedStates,0);assert.equal(weekly.datedFailedStates,1);assert.equal(daily.datedApprovals,1);
 assert.match(daily.text,/2 état\(s\) ancien\(s\) retiré\(s\)/);assert.match(daily.text,/1 historique\(s\) illisible/);
 assert.match(daily.text,/Incident actuel/);assert.match(daily.text,/Preuve absente/);assert.doesNotMatch(daily.text,/PRIVATE/);
 assert.equal(buildPeriodReport(state,projects,'',1,now,facts).failed,2);
 assert.throws(()=>buildPeriodReport(state,projects,'missing',1,now,facts),/Projet introuvable/);
});
