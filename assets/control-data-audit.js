/* CONTROL — audit local des relations client / projet / tâche.
   Lecture seule : aucun stockage, réseau, réparation automatique ou coût.
   Résultats limités et volontairement sans détails des données privées. */
(function(root){
'use strict';
const DATE=/^\d{4}-\d{2}-\d{2}$/;
const TASK_STATUS=new Set(['todo','doing','review','blocked','done','cancelled']);
const PRIORITIES=new Set(['Normale','Haute','Critique']);
const RESERVED_PROJECT_IDS=new Set(['custom','projects','uxRecent','memo',...Object.getOwnPropertyNames(Object.prototype),'prototype']);
const CLIENT_STATUS=new Set(['Prospect','En cours','Terminé']);
function isRecord(x){return x!==null&&typeof x==='object'&&!Array.isArray(x)}
function validDate(x){
 if(x==='')return true;
 if(typeof x!=='string'||!DATE.test(x))return false;
 const d=new Date(x+'T00:00:00Z');
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===x;
}
function safeId(x){return typeof x==='string'&&x.length>0&&x.length<=180&&!/[\u0000-\u001f]/.test(x)}
function inspect({projects=[],clients=[],actions=[],validateProjectCatalog=true,importedCustomProjectsMalformed=false}={}){
 const projectList=Array.isArray(projects)?projects:[];
 const clientList=Array.isArray(clients)?clients:[];
 const actionList=Array.isArray(actions)?actions:[];
 const ids=new Set(projectList.filter(isRecord).map(x=>x.id).filter(safeId));
 const clientIndex=new Map();
 const issues=[],counts={errors:0,warnings:0};
 const summary={projects:projectList.length,clients:clientList.length,tasks:actionList.length};
 function issue({kind,code,severity='warning',id='',message}){
  counts[severity==='error'?'errors':'warnings']++;
  if(issues.length<120)issues.push({kind,code,severity,id:safeId(id)?id:'',message});
 }
 function duplicates(items,kind){
  const seen=new Set();
  for(const x of items){
   if(!isRecord(x)||!safeId(x.id))continue;
   if(seen.has(x.id))issue({kind,code:'duplicate_id',severity:'error',id:x.id,message:'Identifiant répété : association à vérifier.'});
   else seen.add(x.id);
  }
 }
 if(!Array.isArray(projects))issue({kind:'project',code:'malformed_collection',severity:'error',message:'Liste des projets non valide.'});
 if(importedCustomProjectsMalformed)issue({kind:'project',code:'malformed_collection',severity:'error',message:'Liste des projets personnalisés de la sauvegarde non valide.'});
 if(!Array.isArray(clients))issue({kind:'client',code:'malformed_collection',severity:'error',message:'Collection Clients non valide. Sauvegardez avant toute correction.'});
 if(!Array.isArray(actions))issue({kind:'task',code:'malformed_collection',severity:'error',message:'Collection Tâches non valide. Sauvegardez avant toute correction.'});
 for(const project of projectList){
  if(!isRecord(project))issue({kind:'project',code:'malformed',severity:'error',message:'Fiche projet non valide.'});
  else if(!safeId(project.id))issue({kind:'project',code:'missing_id',severity:'error',message:'Identifiant de projet absent ou invalide.'});
 }
 duplicates(projectList,'project');
 for(const client of clientList){
  if(!isRecord(client)){issue({kind:'client',code:'malformed',severity:'error',message:'Fiche client non valide.'});continue;}
  const id=client.id;
  if(!safeId(id))issue({kind:'client',code:'missing_id',severity:'error',message:'Identifiant client absent ou invalide.'});
  else if(clientIndex.has(id))issue({kind:'client',code:'duplicate_id',severity:'error',id,message:'Identifiant client utilisé par plusieurs fiches.'});
  else clientIndex.set(id,client);
  if(typeof client.name!=='string'||!client.name.trim())issue({kind:'client',code:'invalid_name',severity:'error',id,message:'Nom de fiche client absent.'});
  if(validateProjectCatalog&&client.project&&(!safeId(client.project)||!ids.has(client.project)))
   issue({kind:'client',code:'orphan_project',id,message:'Projet client introuvable dans ce navigateur.'});
  if(client.nextDue&&!validDate(client.nextDue))
   issue({kind:'client',code:'invalid_date',id,message:'Date de prochaine étape invalide.'});
  if(client.status&&!CLIENT_STATUS.has(client.status))
   issue({kind:'client',code:'unknown_status',id,message:'Statut client ancien ou inconnu.'});
 }
 duplicates(actionList,'task');
 for(const task of actionList){
  if(!isRecord(task)){issue({kind:'task',code:'malformed',severity:'error',message:'Tâche non valide.'});continue;}
  const id=task.id;
  if(!safeId(id))issue({kind:'task',code:'missing_id',severity:'error',message:'Identifiant de tâche absent ou invalide.'});
  if(typeof task.title!=='string'||!task.title.trim())
   issue({kind:'task',code:'invalid_title',severity:'error',id,message:'Intitulé de tâche absent.'});
  if(validateProjectCatalog&&task.project&&(!safeId(task.project)||!ids.has(task.project)))
   issue({kind:'task',code:'orphan_project',id,message:'Projet de la tâche introuvable dans ce navigateur.'});
  if(task.due&&!validDate(task.due))
   issue({kind:'task',code:'invalid_date',id,message:'Date de tâche invalide.'});
  if(!TASK_STATUS.has(task.status))
   issue({kind:'task',code:'unknown_status',id,message:'Statut de tâche ancien ou inconnu.'});
  if(task.priority&&!PRIORITIES.has(task.priority))
   issue({kind:'task',code:'unknown_priority',id,message:'Priorité de tâche ancienne ou inconnue.'});
  if(task.clientId!==undefined&&task.clientId!==null&&task.clientId!==''){
   const client=clientIndex.get(task.clientId);
   if(!client)issue({kind:'task',code:'orphan_client',severity:'error',id,message:'Client lié introuvable : sélectionner un autre client ou retirer le lien.'});
   else if(client.project&&client.project!==task.project)
    issue({kind:'task',code:'cross_project_client',severity:'error',id,message:'Le client lié appartient à un autre projet.'});
  }
 }
 return Object.freeze({
  summary:Object.freeze(summary),
  counts:Object.freeze(counts),
  issues:issues.map(Object.freeze),
  omitted:counts.errors+counts.warnings-issues.length,
  status:counts.errors?'attention':counts.warnings?'review':'clean'
 });
}
// Backup snapshots can contain only part of the project catalog (or no catalog).
// Audit all client/task relations, but do not invent missing-project findings.
function inspectBackup(data,{catalogProjects}={}){
 const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const command=object(data)?data.command:null;
 if(!object(command))throw Error('Sauvegarde CONTROL invalide.');
 // The app stores personalized projects in hub.custom; built-in projects are
 // provided by the catalog and are not re-exported with each backup.
 // Only trust project membership when the caller supplies an actual
 // built-in catalog. Otherwise unknown projects remain unverified, not errors.
 const catalogComplete=Array.isArray(catalogProjects);
 const standard=catalogComplete?catalogProjects.filter(x=>object(x)&&safeId(x.id)):[];
 const hub=object(data.hub)?data.hub:{};
 const custom=Array.isArray(hub.custom)?hub.custom:[]; // Keep malformed rows for the read-only audit.
 const projects=catalogComplete?[...standard,...custom]:[];
 // A corrupted personalized-project list cannot be applied safely: the
 // personal Hub would ignore or overwrite it on subsequent edits.
 const invalidCustom=Object.hasOwn(hub,'custom')&&(
  !Array.isArray(hub.custom)||hub.custom.some(x=>!object(x)||!safeId(x.id)||RESERVED_PROJECT_IDS.has(x.id)||typeof x.name!=='string'||!x.name.trim())
 );
 const customIds=custom.filter(object).map(x=>x.id).filter(safeId);
 const duplicateCustomIds=new Set(customIds).size!==customIds.length;
 // A restore would shadow a built-in project if a personalized project
 // reused the same ID. Do not silently replace the catalog identity.
 const shadowedCatalog=catalogComplete&&customIds.some(id=>standard.some(project=>project.id===id));
 const unsafeCustom=invalidCustom||duplicateCustomIds||shadowedCatalog;
 const report=inspect({
  projects,
  clients:Object.hasOwn(command,'clients')?command.clients:[],
  actions:Object.hasOwn(command,'actions')?command.actions:[],
  validateProjectCatalog:catalogComplete,
  importedCustomProjectsMalformed:Object.hasOwn(hub,'custom')&&!Array.isArray(hub.custom)
 });
 const workflow=inspectWorkflow({projects,actions:command.actions??[],missions:command.missions??[],goalPlans:command.goalPlans??[],validateProjectCatalog:catalogComplete});
 const counts=Object.freeze({errors:report.counts.errors+workflow.counts.errors,warnings:report.counts.warnings+workflow.counts.warnings});
 const issues=[...report.issues,...workflow.issues].slice(0,120).map(Object.freeze);
 return Object.freeze({...report,counts,issues,omitted:counts.errors+counts.warnings-issues.length,status:counts.errors?'attention':counts.warnings?'review':'clean',workflowSummary:Object.freeze(workflow.summary),unrestorable:unsafeCustom});
}
function inspectWorkflow({projects=[],actions=[],missions=[],goalPlans=[],validateProjectCatalog=true}={}){
 const catalog=new Set((Array.isArray(projects)?projects:[]).filter(isRecord).map(p=>p.id));
 const issues=[],counts={errors:0,warnings:0},groups=new Map(),goals=new Map(),tasks=new Map(),missionIds=new Set();
 const emit=(code,message,kind,severity='error')=>{counts[severity==='error'?'errors':'warnings']++;if(issues.length<80)issues.push({code,message,kind,severity})};
 const records=(value,kind)=>{if(!Array.isArray(value)){emit('malformed_collection','Collection non valide.',kind);return []}return value.filter(x=>{if(isRecord(x))return true;emit('malformed_record','Fiche non valide.',kind);return false})};
 const aa=records(actions,'task'),mm=records(missions,'mission'),gg=records(goalPlans,'goal');
 for(const t of aa){if(!safeId(t.id))continue;const list=tasks.get(t.id)||[];list.push(t);tasks.set(t.id,list)}
 for(const g of gg){
  if(!safeId(g.id)||goals.has(g.id)){emit('goal_id','Identifiant d’objectif absent ou répété.','goal');continue}
  goals.set(g.id,g);
  if(validateProjectCatalog&&!catalog.has(g.project))emit('goal_project','Projet de l’objectif introuvable.','goal','warning');
  if(!Array.isArray(g.steps)||g.steps.length<2||g.steps.length>8||g.steps.some(s=>!isRecord(s)||typeof s.criterion!=='string'||!s.criterion.trim()))emit('goal_steps','Étapes ou critères de réussite invalides.','goal');
  if(g.taskLinks!==undefined&&!Array.isArray(g.taskLinks)){emit('goal_links','Liste de tâches liées invalide.','goal');continue}
  const indices=new Set();
  for(const l of g.taskLinks||[]){
   if(!isRecord(l)||!Number.isInteger(l.index)||l.index<0||!Array.isArray(g.steps)||l.index>=g.steps.length||indices.has(l.index)||!safeId(l.taskId)||l.approvalId!=='local-'+g.id.replace(/[^a-z0-9_-]/gi,'')+'-step-'+l.index){emit('goal_link_invalid','Référence de tâche ou étape incohérente.','goal');continue}
   indices.add(l.index);const rows=tasks.get(l.taskId)||[];
   if(!rows.length)emit('goal_task_missing','Tâche liée absente du stockage.','goal','warning');
   else if(rows.length!==1||rows[0].project!==g.project||(rows[0].goalApprovalId&&rows[0].goalApprovalId!==l.approvalId))emit('goal_task_conflict','Tâche liée ambiguë ou appartenant à un autre projet.','goal');
  }
 }
 for(const m of mm){
  if(!safeId(m.id)||missionIds.has(m.id))emit('mission_id','Identifiant de mission absent ou répété.','mission');
  missionIds.add(m.id);
  if(validateProjectCatalog&&m.project&&!catalog.has(m.project))emit('mission_project','Projet de mission introuvable.','mission','warning');
  if(!['todo','doing','review','done',...(!m.planId?['error']:[])].includes(m.status))emit('mission_status','État de mission inconnu.','mission','warning');
  if(m.goalPlanId){const g=goals.get(m.goalPlanId);if(!g||g.project!==m.project||!m.planId)emit('mission_goal','Objectif de mission absent ou incompatible.','mission')}
  if(m.planId){const rows=groups.get(m.planId)||[];rows.push(m);groups.set(m.planId,rows)}
 }
 for(const [pid,rows] of groups){
  rows.sort((a,b)=>a.planStep-b.planStep);
  if(!safeId(pid)||rows.length!==4||new Set(rows.map(m=>m.id)).size!==4||rows.some((m,i)=>m.planStep!==i+1||m.project!==rows[0].project||(m.goalPlanId||'')!==(rows[0].goalPlanId||''))){emit('plan_structure','Plan multi-IA incomplet ou incohérent.','mission');continue}
  let previous=true;
  for(const m of rows){
   const approved=m.status==='done'&&m.evidenceApproved===true&&typeof m.result==='string'&&!!m.result.trim()&&typeof m.evidence==='string'&&!!m.evidence.trim();
   if(m.status==='done'&&!approved)emit('mission_evidence','Mission déclarée terminée sans preuve et confirmation.','mission');
   if(!previous&&m.status!=='todo')emit('mission_order','Étape commencée avant validation de la précédente.','mission');
   previous=previous&&approved;
  }
 }
 return {counts,issues,omitted:counts.errors+counts.warnings-issues.length,summary:{goals:gg.length,missions:mm.length,plans:groups.size}};
}
const api={validDate,inspect,inspectBackup,inspectWorkflow};
if(typeof module==='object'&&module.exports)module.exports=api;
if(root)root.CONTROL_DATA_AUDIT=api;
})(typeof window==='object'?window:undefined);
