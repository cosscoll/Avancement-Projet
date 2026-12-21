/* CONTROL Operator core: read-only local search and explicit local action proposals.
 * Deterministic commands, not a connected LLM or an external automation. */
(()=>{'use strict';
const fold=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,' ').replace(/\s+/g,' ').trim();
const trim=(s,n=180)=>String(s??'').trim().slice(0,n);
const arr=x=>Array.isArray(x)?x:[];
const statuses={todo:'à lancer',doing:'en cours (déclaré)',review:'à vérifier',done:'terminée',error:'échec signalé',cancelled:'annulée'};
const openTask=a=>['todo','doing'].includes(a?.status);
const activeTask=a=>['todo','doing','review','blocked'].includes(a?.status);
function findProject(query,projects,scope){
 const q=' '+fold(query).replace(/[,;:!?().«»]+/g,' ').replace(/\s+/g,' ')+' ';
 const available=scope&&scope!=='general'?arr(projects).filter(p=>p.id===scope):arr(projects);
 const matches=available.map(p=>{
  const aliases=[p.id,p.name,p.short].filter(v=>typeof v==='string'&&v.length>=2);
  const score=aliases.reduce((n,v)=>{const s=fold(v).replace(/[,;:!?().«»]+/g,' ').replace(/\s+/g,' ').trim();return s&&q.includes(' '+s+' ')?Math.max(n,s.length):n},0);
  return {project:p,score};
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
 return matches[0]?.project||available.find(p=>p.id===scope)||null;
}
function validateDate(value){
 const match=String(value||'').match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)$/);
 if(!match)return false;
 const [y,m,d,h,min]=match.slice(1).map(Number);
 return y>=2020&&y<=2100&&m>=1&&m<=12&&h<=23&&min<=59&&d>=1&&d<=new Date(y,m,0).getDate();
}
// Reject nonexistent and ambiguous local wall-clock times in the device timezone.
function validateLocalDateTime(value){
 if(!validateDate(value))return false;
 const [year,month,day,hour,minute]=value.match(/\d+/g).map(Number);
 const same=d=>d.getFullYear()===year&&d.getMonth()+1===month&&d.getDate()===day&&d.getHours()===hour&&d.getMinutes()===minute;
 const instant=new Date(value);
 if(!Number.isFinite(+instant)||!same(instant))return false;
 // A repeated wall-clock minute maps to two instants during a backward DST shift.
 for(const delta of [-180,-120,-90,-60,-30,30,60,90,120,180]){
  if(same(new Date(+instant+delta*60000)))return false;
 }
 return true;
}
function parseDate(query){
 const s=String(query||'');
 // This interface accepts only a single unambiguous device-local wall-clock time.
 // Reject explicit timezones and offsets rather than silently converting them.
 if(/(?:\d{1,2}:\d{2}|\d{1,2}h\d{2})(?:UTC|GMT|CET|CEST|EST|EDT|BST|WET|WEST|EET|EEST|IST|JST|PST|PDT|HNE|HAE|HNC|HAC|HNR|HAR|HNP|HAP|(?:Africa|America|Antarctica|Arctic|Asia|Atlantic|Australia|Europe|Indian|Pacific)\/[A-Za-z_]+(?:\/[A-Za-z_]+)?)/i.test(s))return null;
 if(/\b(?:UTC|GMT|CET|CEST|BST|WET|WEST|EET|EEST|IST|JST|EDT|PST|PDT|HNE|HAE|HNC|HAC|HNR|HAR|HNP|HAP)\b/i.test(s)||/\bEST\b/.test(s)||/\b(?:Africa|America|Antarctica|Arctic|Asia|Atlantic|Australia|Europe|Indian|Pacific)\/[A-Za-z_]+(?:\/[A-Za-z_]+)?\b/.test(s)||/(?:\d{1,2}:\d{2}|\d{1,2}h\d{2})\s*Z\b/i.test(s)||/(?:\d{1,2}:\d{2}|\d{1,2}h\d{0,2})\s*[+\-\u2212\u2010-\u2015\uFE63\uFF0B\uFF0D]\s*\d{1,2}(?::?\d{2})?\b/i.test(s))return null;
 const zoneContext=s.replace(/\b(?:heure|horaire)\s+(?:de|du|d['’])\s+(?:travail|d[eé]but|fin|pause|r[eé]union)\b/gi,'');
 if(/\b(?:heure|horaire|fuseau|timezone)\s+(?:(?:de|du|d['’]|en)\s+)?[A-Za-zÀ-ÿ_-]+(?:\s+[A-Za-zÀ-ÿ_-]+){0,2}/i.test(zoneContext))return null;
 const dates=[...s.matchAll(/\b(?:\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})(?=\b|T\d{1,2}:)/g)];
 const times=[...s.matchAll(/(?:\b|à\s+|a\s+|T)(\d{1,2})\s*(?:h|:)\s*(\d{2})?/gi)];
 if(dates.length!==1||times.length!==1||times[0].index<dates[0].index+dates[0][0].length)return null;
 if(/\b(?:ou|soit)\b/i.test(s.slice(dates[0].index+dates[0][0].length)))return null;
 const d=dates[0][0],parts=d.includes('/')?d.split('/'):d.split('-');
 const [y,m,day]=d.includes('/')?[parts[2],parts[1],parts[0]]:parts;
 const t=times[0];
 if(/^\d/.test(s.slice(t.index+t[0].length)))return null;
 if(/^[:.,]\d/.test(s.slice(t.index+t[0].length)))return null;
 const date=y+'-'+m.padStart(2,'0')+'-'+day.padStart(2,'0')+'T'+t[1].padStart(2,'0')+':'+(t[2]||'00');
 return validateDate(date)&&validateLocalDateTime(date)?date:null;
}
function visible(data,scope){
 const projects=arr(data?.projects),selected=projects.find(p=>p.id===scope);
 const allowed=p=>!selected||p===selected.id;
 return {projects:selected?[selected]:projects,selected,actions:arr(data?.actions).filter(x=>allowed(x.project)),
 missions:arr(data?.missions).filter(x=>allowed(x.project)),
 events:arr(data?.events).filter(x=>allowed(x.project)),
 meetings:arr(data?.meetings).filter(x=>allowed(x.projectId||x.project))};
}
function inferTitle(query,kind,project){
 let s=String(query||'');
 s=kind==='task'?s.replace(/^.*?\b(?:tâche|tache|action)\b\s*(?:de\s+|pour\s+|:\s*)?/i,''):
 s.replace(/^.*?\b(?:rendez-vous|rdv|réunion|reunion|événement|evenement)\b\s*(?:de\s+|pour\s+|:\s*)?/i,'');
 s=s.replace(/\b(?:le\s+)?\d{1,2}\/\d{1,2}\/\d{4}\b.*$/,'').replace(/\b(?:le\s+)?\d{4}-\d\d-\d\d\b.*$/,'');
 s=s.replace(/[.,;:!?\s]+$/,'');
 if(project){const alias=fold(project.id).replace(/[^a-z0-9-]/g,'');s=s.replace(new RegExp('\\s+(?:dans|sur|pour)\\s+(?:le\\s+|la\\s+)?(?:projet\\s+)?'+alias+'\\s*$','i'),'')}
 return trim(s.replace(/^(?:de |d['’]|pour |: )/i,'').replace(/[.,;:\s]+$/,''),160);
}
// A confirmation must describe the actual currently visible local target, not a stale proposal.
// This is only a device-local preflight. A real server still needs Auth + RLS.
function reviewAction(action,snapshot={},scope='general'){
 if(!action||typeof action!=='object')throw Error('Proposition absente.');
 const project=arr(snapshot.projects).find(p=>p.id===action.projectId);
 if(!project||scope!=='general'&&scope!==project.id)throw Error('Projet non autorisé ou retiré.');
 const title=String(action.title||'').trim();
 if(!title||title.length>160)throw Error('Intitulé manquant ou trop long.');
 const target='Projet « '+trim(project.name,120)+' »';
 const type=String(action.type||'');
 if(type==='create_action')return {target,before:'Aucune nouvelle tâche.',after:'Créer la tâche « '+title+' » (à faire).',risk:'Faible : écriture sur cet appareil uniquement.',projectName:project.name};
 if(type==='create_event'){
  if(!validateLocalDateTime(action.date)||new Date(action.date)<=new Date())throw Error('Date future locale invalide ou ambiguë.');
  return {target,before:'Aucun nouvel événement.',after:'Créer « '+title+' » le '+action.date+' (heure locale).',risk:'Modéré : agenda local seulement, sans invitation externe.',projectName:project.name};
 }
 if(type==='complete_action'){
  const candidates=arr(snapshot.actions).filter(x=>x.id===action.id&&x.project===project.id);
  const current=candidates.length===1&&candidates[0].title===title?candidates[0]:null;
  if(!current||!openTask(current)||!action.expectedStatus||current.status!==action.expectedStatus)throw Error('Statut modifié : préparer une nouvelle confirmation.');
  return {target,before:'« '+title+' » : '+(statuses[current.status]||current.status)+'.',after:'« '+title+' » : terminée (statut déclaratif, aucune exécution automatique).',risk:'Modéré : change uniquement le statut local.',projectName:project.name};
 }
 if(type==='update_event'||type==='delete_event'){
  const candidates=arr(snapshot.events).filter(x=>x.id===action.id&&x.project===project.id);
  const current=candidates.length===1&&candidates[0].title===title?candidates[0]:null;
  if(!current||typeof action.expectedDate!=='string'||current.date!==action.expectedDate)throw Error('Événement modifié : préparer une nouvelle confirmation.');
  if(type==='delete_event')return {target,before:'« '+title+' » : '+current.date+'.',after:'Supprimer définitivement cet événement local.',risk:'Élevé : suppression irréversible sur cet appareil.',projectName:project.name};
  if(!validateLocalDateTime(action.date)||new Date(action.date)<=new Date())throw Error('Nouvelle date future locale invalide ou ambiguë.');
  if(action.date===current.date)throw Error('Aucune modification de date à confirmer.');
  return {target,before:'« '+title+' » : '+current.date+'.',after:'« '+title+' » : '+action.date+' (heure locale).',risk:'Modéré : déplacement local sans invitation externe.',projectName:project.name};
 }
 throw Error('Type d’action interdit.');
}
function lookupWork(raw,snapshot,project){
 const query=fold(raw).replace(/[^a-z0-9]+/g,' ').trim();
 const request=query.match(/^(?:cherche|recherche|trouve|retrouve|montre)(?: moi)? (?:les? |la |ma |mes |une? |des )?(taches?|actions?|missions?)\b(.*)$/);
 if(!request)return null;
 const mission=request[1].startsWith('mission');
 const normalize=s=>fold(s).replace(/[^a-z0-9]+/g,' ').trim();
 let terms=' '+request[2].trim()+' ';
 if(project){
  for(const alias of [project.id,project.name,project.short].map(normalize).filter(s=>s.length>1).sort((a,b)=>b.length-a.length)){
   if(terms.includes(' '+alias+' ')){terms=terms.replace(' '+alias+' ',' ');break}
  }
 }
 const tokens=terms.split(/\s+/).filter(t=>t&&!['du','de','pour','sur','dans','le','la','les','projet','avec','intitulee','contenant'].includes(t));
 const projects=new Map(arr(snapshot.projects).map(p=>[p.id,p.name]));
 const source=arr(mission?snapshot.missions:snapshot.actions);
 const ids=new Set(),duplicates=new Set();
 for(const x of source){if(ids.has(x?.id))duplicates.add(x?.id);ids.add(x?.id)}
 const matches=source.filter(x=>{
  if(!x||!projects.has(x.project)||(project&&x.project!==project.id)||typeof x.title!=='string'||!x.title.trim())return false;
  const text=normalize(x.title+' '+(mission?x.provider||'':''));
  return tokens.every(t=>text.includes(t));
 }).reverse();
 const links=[],lines=[];
 for(const x of matches.slice(0,8)){
  const title=trim(x.title,110),name=trim(projects.get(x.project),80);
  const state=({todo:'À faire',doing:'En cours',blocked:'Bloquée',review:'À vérifier',done:'Terminée',error:'Échec',cancelled:'Annulée'})[x.status]||'État inconnu';
  lines.push('• '+title+' — '+name+' · '+state);
  if(typeof x.id!=='string'||!x.id||duplicates.has(x.id)||typeof x.project!=='string')continue;
  const href='#/control/'+(mission?'missions?mission=':'inbox?task=')+encodeURIComponent(x.id)+'&project='+encodeURIComponent(x.project);
  links.push({label:'Ouvrir · '+title+' · '+name,href});
 }
 const heading=matches.length?(mission?'Missions':'Tâches')+' trouvées : '+matches.length+(matches.length>8?' (8 affichées)':''):'Aucun résultat dans cette sélection.';
 return {kind:'read',text:[heading,...lines,'Source : jusqu’à 500 fiches locales récentes.'].join('\n'),links};
}
function interpret(input,snapshot={},scope='general'){
 const raw=trim(input,1200),q=fold(raw),projects=arr(snapshot?.projects);
 if(scope!=='general'&&!projects.some(p=>p.id===scope))return {kind:'help',text:'Projet introuvable. Accès refusé.'};
 const aliasQuery=' '+q.replace(/[,;:!?().«»]+/g,' ').replace(/\s+/g,' ')+' ';
 const mentioned=projects.filter(p=>[p.id,p.name,p.short].some(a=>typeof a==='string'&&fold(a).length>=2&&aliasQuery.includes(' '+fold(a).replace(/[,;:!?().«»]+/g,' ').replace(/\s+/g,' ').trim()+' ')));
 if(mentioned.length>1)return {kind:'help',text:'Plusieurs projets mentionnés : préciser un seul projet.'};
 if(scope!=='general'&&mentioned.some(p=>p.id!==scope))return {kind:'help',text:'Projet différent du projet sélectionné : changer de projet.'};
 const v=visible(snapshot,scope),project=findProject(raw,v.projects,scope);
 if(!q)return {kind:'help',text:'Décris un projet, une tâche, une mission ou un événement à retrouver.'};
 // Refuse requests that explicitly negate an action, ask how to do it, or merely
 // ask for a simulation. Pattern matching must never turn "ne crée pas" into a proposal.
 const actionWords='(?:note|reprogramme|reprogrammer|cree|creer|ajoute|ajouter|programme|programmer|planifie|planifier|supprime|supprimer|annule|annuler|efface|decale|decaler|deplace|deplacer|modifie|modifier|termine|terminer|acheve|marque)';
 const negated=new RegExp('\\b(?:ne|n)\\s+(?:(?:me|nous)\\s+)?'+actionWords+'\\b[^.!?]{0,45}\\bpas\\b').test(q);
 const instructional=new RegExp('\\b(?:comment|expliquer comment)\\s+'+actionWords+'\\b').test(q);
 const simulated=new RegExp('\\b(?:sans rien|sans vraiment|sans effectivement)\\s+'+actionWords+'\\b').test(q);
 const indirect=new RegExp('\\b(?:ne pas|pas|jamais|sans|comment|simule|simulation)\\b.{0,60}\\b'+actionWords+'\\b').test(q);
 const prohibition=new RegExp('\\b(?:ne|n)\\s+(?:(?:me|nous)\\s+)?'+actionWords+'\\b.{0,45}\\b(?:jamais|plus|rien|aucun|aucune)\\b').test(q);
 if(negated||instructional||simulated||indirect||prohibition)return {kind:'help',text:'Cette demande ne sera pas traitée comme une autorisation d’agir. Décris séparément une action souhaitée et confirme-la explicitement.'};
 if(/(?:connecte|synchronise|envoie|delegue|lance|demarre)/.test(q)&&/(claude|chatgpt|gemini|codex|compte|gmail)/.test(q))
  return {kind:'help',text:'Les comptes IA externes ne sont pas pilotables depuis cette fonction locale. Aucun fournisseur n’a été déclenché.'};
 // Never downgrade a bulk deletion request into a harmless read-only summary.
 if(/\b(?:efface|supprime|supprimer|detruis|reinitialise|vide|purge)\b/.test(q)&&/\b(?:toutes?|tous|entieres?|integralement|en masse)\b/.test(q))
  return {kind:'help',text:'Suppression en masse interdite depuis cet assistant. Aucune donnée locale ou externe ne sera supprimée.'};
 const found=lookupWork(raw,snapshot,project);if(found)return found;
 const createTask=/(?:cree|creer|ajoute|ajouter|note|planifie)\b/.test(q)&&/\b(?:tache|action)\b/.test(q);
 const createEvent=/(?:cree|creer|ajoute|ajouter|programme|programmer|planifie|planifier)\b/.test(q)&&/\b(?:rdv|rendez[- ]vous|reunion|evenement)\b/.test(q);
 const conflictingMutation=/\b(?:supprime|supprimer|annule|annuler|efface|decale|decaler|deplace|deplacer|reprogramme|reprogrammer|modifie|modifier|termine|terminer|acheve|marque)\b/.test(q);
 if((createTask||createEvent)&&conflictingMutation)
  return {kind:'help',text:'Création et modification ou suppression demandées ensemble. Sépare ces opérations et confirme chacune individuellement.'};
 if(createTask&&createEvent)return {kind:'help',text:'Deux créations différentes ont été demandées. Sépare la tâche et le rendez-vous en demandes distinctes.'};
 if(createTask||createEvent){
  if(!project)return {kind:'help',text:'Choisis un projet ou indique son nom avant toute création.'};
  const type=createTask?'create_action':'create_event';
  return {kind:'draft',action:{type,projectId:project.id,title:inferTitle(raw,createTask?'task':'event',project),date:createEvent?parseDate(raw)||'':''},
   text:createTask?'Vérifie et confirme la tâche à créer localement dans '+project.name+'.':
    'Vérifie et confirme cet événement dans '+project.name+'. Aucun invité ni calendrier externe ne sera contacté.'};
 }
 const eventWord=/\b(?:rdv|rendez[- ]vous|reunion|evenement)\b/.test(q);
 const removeEvent=eventWord&&/\b(?:supprime|supprimer|annule|annuler|efface)\b/.test(q);
 const moveEvent=eventWord&&/\b(?:decale|decaler|deplace|deplacer|reprogramme|reprogrammer|modifie|modifier)\b/.test(q);
 if(removeEvent&&moveEvent)return {kind:'help',text:'Suppression et déplacement demandés ensemble. Choisis une seule action sur cet événement.'};
 if(removeEvent||moveEvent){
  const matches=v.events.filter(e=>(!project||e.project===project.id)&&fold(e.title).length>2&&fold(raw).includes(fold(e.title)));
  if(matches.length!==1)return {kind:'help',text:'Indique le titre exact de l’événement local et son projet. Événements disponibles : '+v.events.filter(e=>!project||e.project===project.id).slice(0,6).map(e=>trim(e.title,80)).join(' · ')+'. Les visios externes ne sont pas supprimées.'};
  const entry=matches[0],date=moveEvent?parseDate(raw)||'':entry.date;
  return {kind:'draft',action:{type:moveEvent?'update_event':'delete_event',projectId:entry.project,id:entry.id,title:entry.title,date,expectedDate:entry.date},
   text:moveEvent?'Vérifie la nouvelle date avant de modifier cet événement local. Aucun calendrier externe ne sera modifié.':
    'Suppression d’un événement local uniquement. Les invitations et calendriers externes ne seront pas modifiés.'};
 }
 if(/\b(?:termine|terminer|acheve|marque)\b/.test(q)&&/\b(?:tache|action)\b/.test(q)){
  const active=v.actions.filter(a=>openTask(a)&&(!project||a.project===project.id));
  const matching=active.filter(a=>fold(a.title).length>2&&fold(raw).includes(fold(a.title)));
  if(matching.length!==1)return {kind:'help',text:'Indique l’intitulé exact de la tâche et son projet. Tâches trouvées : '+active.slice(0,5).map(a=>trim(a.title,80)).join(' · ')};
  return {kind:'draft',action:{type:'complete_action',projectId:matching[0].project,id:matching[0].id,title:matching[0].title,expectedStatus:matching[0].status},
    text:'Marquer la tâche terminée ? Cette modification demande une confirmation.'};
 }
 if(/\b(?:quelle ia|quelles ia|qui travaille|agent|missions?|en cours|delegue)\b/.test(q)&&!/\b(?:rendez|agenda)\b/.test(q)){
  const rows=project?v.missions.filter(m=>m.project===project.id):v.missions;
  if(!rows.length)return {kind:'read',text:'Aucune mission IA enregistrée pour ce périmètre. Les conversations des fournisseurs ne sont pas accessibles en direct.'};
  return {kind:'read',text:'Missions déclarées dans CONTROL ('+rows.length+') :\n'+rows.slice().reverse().slice(0,10).map(m=>'• '+trim(m.title,90)+' — '+trim(m.provider,30)+' — '+(statuses[m.status]||'état inconnu')).join('\n')+'\n« En cours » est un état déclaratif, pas une preuve d’activité en direct.',links:[{label:'Missions',href:'#/control/missions'}]};
 }
 if(/\b(?:agenda|calendrier|planning|rdv|rendez[- ]vous|visios?|reunions?|evenements?)\b/.test(q)){
  const events=[...v.events.filter(e=>!project||e.project===project.id).map(e=>({title:e.title,date:e.date})),...v.meetings.filter(e=>!project||(e.projectId||e.project)===project.id).map(e=>({title:e.title,date:e.startsAt}))].filter(e=>e.date&&Date.parse(e.date)>=Date.now()).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
  return {kind:'read',text:events.length?'Prochains rendez-vous et événements enregistrés localement :\n'+events.slice(0,8).map(e=>'• '+trim(e.title,100)+' — '+trim(e.date,24)).join('\n')+'\nAucun calendrier externe synchronisé.':'Aucun événement futur enregistré dans CONTROL. Tes calendriers externes ne sont pas consultés.',links:[{label:'Calendrier',href:'#/control/calendar'},{label:'Visios',href:'#/control/meetings'}]};
 }
 if(/\b(?:taches?|actions?|priorites?|retard|a faire|todo)\b/.test(q)){
  const today=new Date(),day=today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+String(today.getDate()).padStart(2,'0');
  const overdue=/\bretard\b/.test(q),priority=/\bpriorites?\b/.test(q);
  const due=a=>typeof a.due==='string'&&validateDate(a.due+'T00:00')?a.due:'';
  const open=v.actions.filter(a=>['todo','doing','review','blocked'].includes(a.status)&&(!project||a.project===project.id)&&(!overdue||(due(a)&&due(a)<day)));
  const rank=a=>due(a)&&due(a)<day?0:due(a)===day?1:a.priority==='Critique'?2:a.priority==='Haute'?4:due(a)?5:6;
  const ordered=priority||overdue?open.slice().sort((a,b)=>rank(a)-rank(b)||(due(a)||'9999').localeCompare(due(b)||'9999')||String(a.title||'').localeCompare(String(b.title||''),'fr')):open.slice().reverse();
  return {kind:'read',text:open.length?(overdue?'Actions en retard':priority?'Actions par priorité':'Actions ouvertes')+' ('+open.length+') :\n'+ordered.slice(0,10).map(a=>'• '+trim(a.title,100)+' — '+(a.priority||'Normale')+(a.status==='blocked'?' · Bloquée':a.status==='review'?' · À vérifier':'')+(due(a)?' · '+due(a):'')).join('\n'):(overdue?'Aucune action en retard enregistrée dans CONTROL pour ce périmètre.':'Aucune action ouverte enregistrée dans CONTROL pour ce périmètre.'),links:[{label:'À traiter',href:'#/control/inbox'}]};
 }
 if(/\b(?:ou|retrouve|localise|projets?|avance|statut|etat|progression|reste a faire)\b/.test(q)){
  if(!project)return {kind:'read',text:'Projets CONTROL :\n'+v.projects.slice(0,20).map(p=>'• '+trim(p.name,90)+' — '+(p.status||'Statut inconnu')).join('\n')+'\nLes statuts de référence peuvent être anciens.',links:[{label:'Projets',href:'#/control/manager'}]};
  const actions=v.actions.filter(a=>a.project===project.id),missions=v.missions.filter(m=>m.project===project.id);
  return {kind:'read',text:'Projet : '+project.name+'\nStatut de référence : '+(project.status||'Non renseigné')+'\nRésumé : '+trim(project.summary||project.description||'Non renseigné',300)+'\nActions ouvertes : '+actions.filter(activeTask).length+' / '+actions.length+'\nMissions déclarées : '+missions.length+', dont '+missions.filter(m=>m.status==='doing').length+' en cours (non vérifiées en direct).\nSource : fiche projet CONTROL et enregistrements locaux.',
   links:[{label:'Ouvrir le projet',href:'#/project/'+encodeURIComponent(project.id)+'/pilot'},{label:'Missions',href:'#/control/missions'}]};
 }
 return {kind:'help',text:'Demandes prises en charge : « Où en est UCP ? », « Quelle IA travaille sur UCP ? », « Mes tâches », « Mon agenda », « Crée une tâche préparer le devis pour UCP », « Programme un rendez-vous le 25/10/2026 à 14h30 pour UCP ». Cette fonction consulte CONTROL local ; elle ne code pas encore des sites et ne commande pas les fournisseurs IA.'};
}
// The management assistant is deliberately read-only. Resolve aliases at word
// boundaries, including punctuation, and never silently widen an invalid scope.
const words=s=>' '+fold(s).replace(/[^a-z0-9]+/g,' ').trim()+' ';
function managerScope(input,projects,selected=''){
 const list=arr(projects).filter(p=>p&&typeof p.id==='string'&&p.id);
 if(selected&&list.filter(p=>p.id===selected).length!==1)return {ok:false,text:'Projet sélectionné introuvable. Choisis un projet disponible.'};
 const q=words(input);
 const matches=list.filter(p=>[p.id,p.name,p.short].some(a=>typeof a==='string'&&fold(a).length>=2&&q.includes(words(a))));
 if(matches.length>1)return {ok:false,text:'Plusieurs projets mentionnés. Choisis un seul projet pour cette synthèse.'};
 if(selected&&matches.length&&matches[0].id!==selected)return {ok:false,text:'La demande concerne un autre projet. Change le périmètre avant de continuer.'};
 return {ok:true,scope:selected||matches[0]?.id||''};
}
function managerHistory(messages,scope){
 return arr(messages).filter(m=>m&&typeof m.text==='string'&&['user','assistant'].includes(m.role)&&(m.project||'')===scope).slice(-12);
}
// Read-only metadata: do not surface incident narratives, proof URLs or historical
// result excerpts in the manager answer, even for a selected project.
function managerMissionFacts(m){
 const present=v=>typeof v==='string'&&!!v.trim();
 const proof=present(m.planId?m.evidence:m.proofUrl);
 const result=present(m.result),approved=!!m.planId&&m.status==='done'&&m.evidenceApproved===true&&proof&&result;
 const history=m.missionHistory;
 const usable=history&&Array.isArray(history.entries)&&history.entries.length<=12&&Number.isSafeInteger(history.omitted)&&history.omitted>=0&&history.entries.every(e=>e&&['todo','doing','review','error','done','unknown'].includes(e.status)&&typeof e.result==='string'&&typeof e.proof==='string');
 return {proof,result,approved,needsProof:['review','done'].includes(m.status)&&(!proof||!result||!!m.planId&&!approved),
  failedStates:usable?history.entries.filter(e=>e.status==='error').length:0,
  omitted:usable?history.omitted:0,historyUnavailable:history!==undefined&&!usable};
}
function managerRead(input,data={},selected='',now=new Date()){
 const resolved=managerScope(input,data.projects,selected);
 if(!resolved.ok)return {...resolved,kind:'refused',links:[]};
 const scope=resolved.scope,q=fold(input),projects=arr(data.projects);
 if(/\b(?:cree|creer|ajoute|ajouter|termine|terminer|supprime|supprimer|modifie|modifier|annule|annuler|envoie|envoyer|connecte|connecter|synchronise|synchroniser|lance|lancer|execute|executer)\b/.test(q))return {ok:false,scope,kind:'refused',text:'Le chef de projet central est en lecture seule. Pour modifier une tâche ou une mission, ouvre son espace dédié ; aucune action n’a été exécutée.',links:[]};
 const scoped=x=>x&&(!scope||x.project===scope),title=x=>typeof x.title==='string'&&x.title.trim();
 const actions=arr(data.actions).filter(x=>scoped(x)&&title(x)&&activeTask(x));
 const missions=arr(data.missions).filter(x=>scoped(x)&&title(x));
 const day=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 const due=x=>typeof x.due==='string'&&validateDate(x.due+'T00:00')?x.due:'';
 const rank=x=>x.kind==='mission'?(x.status==='error'?2.5:3):due(x)&&due(x)<day?0:due(x)===day?1:x.priority==='Critique'?2:x.priority==='Haute'?4:due(x)?5:6;
 const sort=rows=>rows.slice().sort((a,b)=>rank(a)-rank(b)||(due(a)||'9999').localeCompare(due(b)||'9999')||String(a.title).localeCompare(String(b.title),'fr'));
 const label=x=>projects.find(p=>p.id===x.project)?.name||'Sans projet associé';
 const target=(x,kind)=>{const list=kind==='mission'?arr(data.missions):arr(data.actions);if(typeof x.id!=='string'||!x.id||list.filter(v=>v?.id===x.id).length!==1)return null;return {label:trim(x.title,100),href:'#/control/'+(kind==='mission'?'missions?mission=':'inbox?task=')+encodeURIComponent(x.id)+(kind==='action'&&scope?'&project='+encodeURIComponent(scope):'')};};
 const facts=m=>managerMissionFacts(m);
 const detail=x=>{const f=facts(x);if(x.status==='error')return ' · Examiner le blocage puis reprendre manuellement';if(x.status==='review')return ' · '+(!f.result?'Compte rendu manquant':!f.proof?'Preuve manquante':'Relire le résultat et la preuve');if(x.status==='done'&&f.needsProof)return ' · '+(!f.result?'Compte rendu manquant':!f.proof?'Preuve manquante':'Approbation du plan manquante');return ''};
 const line=x=>'• '+trim(x.title,110)+' — '+label(x)+(x.kind==='mission'?' · '+(x.status==='error'?'Échec signalé':x.status==='review'?'Résultat à vérifier':statuses[x.status]||'État inconnu')+(x.provider?' · '+trim(x.provider,40):'')+detail(x):(x.status==='blocked'?' · Bloquée':x.status==='review'?' · À vérifier':'')+(x.priority?' · '+x.priority:'')+(due(x)?' · '+due(x):''));
 const rows=(items,heading,empty,extra='')=>({ok:true,scope,kind:'read',text:(items.length?heading+' ('+items.length+') :\n'+items.slice(0,8).map(line).join('\n')+(items.length>8?'\n'+(items.length-8)+' autre(s) élément(s) non affiché(s).':''):empty)+extra+'\nSource : données locales enregistrées ; aucun suivi externe en direct.',links:items.slice(0,8).map(x=>target(x,x.kind||'action')).filter(Boolean)});
 const blocked=/\b(?:blocages?|bloquees?|bloques?|problemes?|obstacles?)\b/.test(q);
 if(blocked)return rows(sort(actions.filter(x=>x.status==='blocked').map(x=>({...x,kind:'action'})).concat(missions.filter(x=>x.status==='error').map(x=>({...x,kind:'mission'})))),'Blocages signalés localement','Aucune tâche bloquée ni mission en échec enregistrée dans ce périmètre. Cela ne prouve pas l’absence de problème.','\nLes priorités critiques ne sont pas automatiquement des blocages.');
 if(/\b(?:priorites?|urgences?|prochaines? actions?|quoi faire)\b/.test(q))return rows(sort(actions.map(x=>({...x,kind:'action'})).concat(missions.filter(x=>x.status==='review'||x.status==='error'||x.status==='done'&&facts(x).needsProof).map(x=>({...x,kind:'mission'})))),'Priorités locales','Aucune priorité locale enregistrée dans ce périmètre.');
 if(/\b(?:retard|retards)\b/.test(q))return rows(sort(actions.filter(x=>due(x)&&due(x)<day)),'Tâches en retard','Aucune tâche en retard enregistrée.');
 if(/\b(?:aujourd hui|aujourd'hui|ce jour)\b/.test(q)&&/\b(?:taches?|actions?|echeances?)\b/.test(q))return rows(sort(actions.filter(x=>due(x)===day)),'Tâches dues aujourd’hui','Aucune tâche due aujourd’hui enregistrée.');
 if(/\b(?:preuves?|justificatifs?|incidents?|historique des missions?)\b/.test(q)){
  const provider=['ChatGPT','Claude','Gemini','Codex'].filter(p=>words(input).includes(words(p)));
  const pool=missions.filter(x=>!provider.length||provider.some(p=>fold(x.provider)===fold(p)));
  const incident=/\b(?:incidents?|historique)\b/.test(q);
  if(incident){
   const affected=pool.filter(m=>m.status==='error'||facts(m).failedStates>0||facts(m).historyUnavailable);
   const total=affected.reduce((n,m)=>n+facts(m).failedStates,0),omitted=affected.reduce((n,m)=>n+facts(m).omitted,0);
   return rows(sort(affected.map(x=>({...x,kind:'mission'}))),'Missions avec incidents ou historique indisponible','Aucun incident identifiable dans les états conservés.','\n'+total+' état(s) en échec conservé(s), pas nécessairement autant d’incidents distincts. '+omitted+' état(s) ancien(s) retiré(s) dans ces historiques. Les motifs et preuves restent dans la fiche mission.');
  }
  const candidates=pool.filter(m=>facts(m).needsProof);
  return rows(sort(candidates.map(x=>({...x,kind:'mission'}))),'Missions dont le suivi ou la preuve est à compléter','Aucune preuve manquante identifiable parmi les missions à vérifier ou terminées.','\nLa présence d’une preuve ou d’une approbation déclarée ne certifie pas sa validité. Les contenus privés restent dans la fiche mission.');
 }
 if(/\b(?:missions?|quelle ia|quelles ia|qui travaille|agents?)\b/.test(q)){
  const provider=['ChatGPT','Claude','Gemini','Codex'].filter(p=>words(input).includes(words(p)));
  const filter=/\b(?:en echec|echouees?|echoues?)\b/.test(q)?'error':/\b(?:a verifier|validation|validations)\b/.test(q)?'review':/\b(?:en cours|travaille|travaillent)\b/.test(q)?'doing':/\b(?:termines?|terminees?|validees?|valides?)\b/.test(q)?'done':null;
  const selectedMissions=missions.filter(x=>(!provider.length||provider.some(p=>fold(x.provider)===fold(p)))&&(!filter||x.status===filter));
  return rows(selectedMissions.map(x=>({...x,kind:'mission'})),'Missions déclarées'+(filter?' · '+statuses[filter]:'')+(provider.length?' · '+provider.join(', '):''),'Aucune mission enregistrée correspondant à cette demande.','\n« En cours » reste un état déclaratif, pas une preuve d’activité en direct.');
 }
 if(/\b(?:taches?|actions?)\b/.test(q))return rows(sort(actions),'Tâches ouvertes','Aucune tâche ouverte enregistrée.');
 return {ok:true,scope,kind:'summary',links:[]};
}
window.CONTROL_OPERATOR_CORE={interpret,fold,validateDate,validateLocalDateTime,parseDate,findProject,reviewAction,managerScope,managerHistory,managerRead,managerMissionFacts};
})();