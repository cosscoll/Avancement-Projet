/* CONTROL — Registre local multi-IA des automatisations.
 * Les tâches ChatGPT d'origine sont des instantanés publics datés, pas un accès API.
 * Les modifications sont des brouillons locaux, jamais appliquées à un fournisseur.
 */
(()=>{'use strict';
const providers=[
 {id:'ChatGPT',name:'ChatGPT',url:'https://chatgpt.com/scheduled',hint:'ChatGPT → Planifiées : ouvrir la tâche pour voir ses instructions, son modèle éventuel et la modifier.'},
 {id:'Codex',name:'Codex',url:'https://chatgpt.com/codex',hint:'Codex possède un système d’automatisations séparé de ChatGPT. Ouvre Codex pour consulter ses réglages.'},
 {id:'Claude',name:'Claude',url:'https://claude.ai/',hint:'Claude → Cowork → Planifiées / Scheduled. La disponibilité dépend de ton compte.'},
 {id:'Gemini',name:'Gemini',url:'https://gemini.google.com/',hint:'Gemini → Paramètres et aide → Actions planifiées, ou page des tâches programmées.'}
];
let seeded=[],fetched=false,fetching=null;
const get=(s)=>document.querySelector(s);
const h=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
const https=v=>{try{let u=new URL(String(v||''));return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return''}};
const l=(u,label,cls='button')=>https(u)?'<a class="'+cls+'" target="_blank" rel="noopener noreferrer" href="'+h(https(u))+'">'+h(label)+' ↗</a>':'';
const enc=encodeURIComponent;
const localKey='control-automations-v1';
let localLoadedRaw=null;
let localCorrupt=false;function getLocal(){try{const raw=localStorage.getItem(localKey);if(raw===null){localCorrupt=false;localLoadedRaw=null;return{}}const v=JSON.parse(raw);if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid local automations');localCorrupt=false;localLoadedRaw=raw;return v}catch{localCorrupt=true;return{}}}
let local=getLocal();
function save(){if(localCorrupt){toast('Registre local illisible : sauvegarde bloquée pour préserver les données. Ouvre Sauvegardes.');return false}try{if(localStorage.getItem(localKey)!==localLoadedRaw){toast('Le registre a changé dans un autre onglet : brouillon non enregistré. Recharge CONTROL avant de modifier.');return false}const serialized=JSON.stringify(local);localStorage.setItem(localKey,serialized);localLoadedRaw=serialized;return true}catch{toast('Stockage local indisponible : aucun brouillon enregistré.');return false}}
function commitDraft(change){if(localCorrupt){save();return false}let before;try{before=JSON.stringify(local)}catch{toast('Registre illisible : modification refusée.');return false}try{change()}catch{try{local=JSON.parse(before)}catch{}toast('Modification annulée.');return false}if(save())return true;try{local=JSON.parse(before)}catch{}return false}
function all(ctx){return [...seeded,...(Array.isArray(local.extra)?local.extra:[])];}
function activeProviders(ctx){
 const custom=(ctx.projects||[]).flatMap(p=>ctx.state?.[p.id]?.customProviders||[]);
 const ids=new Set([...providers.map(x=>x.id),...custom]);
 for(const t of all(ctx))ids.add(t.provider||'Autre');
 return [...ids].map(id=>providers.find(p=>p.id===id)||{id,name:id,url:'',hint:'Ouvre le fournisseur et consulte ses automatisations.'});
}
function listFor(ctx,id){return all(ctx).filter(t=>t.provider===id);}
function meta(t){return {...t,...(local.edits?.[t.uid]||{})};}
function toast(msg){const e=get('#auto-message');if(e){e.textContent=msg;e.hidden=false;return}alert(msg)}
function localOnlyTag(){return (localCorrupt?'<p role="alert" class="notice"><strong>Le registre local des automatisations est illisible.</strong> Aucun brouillon ne sera enregistré avant récupération. <a href="#/control/backup">Récupérer les données brutes</a>.</p>':'')+'<p class="notice"><strong>Registre CONTROL, pas une synchronisation.</strong> Les informations ci-dessous sont des archives ou fiches locales, jamais un état en temps réel. Une tâche référencée peut avoir été désactivée ou supprimée depuis le dernier relevé. Les changements saisis ici restent des brouillons locaux et ne modifient aucune automatisation réelle.</p>'}
function cardProvider(ctx,p){const ts=listFor(ctx,p.id),count=ts.length;
return '<a class="card auto-provider-card" href="#/automations/'+enc(p.id)+'"><div class="badge">'+h(p.id.slice(0,2))+'</div><strong>'+h(p.name)+'</strong><small>'+count+' automatisation(s) enregistrée(s) · '+(p.id==='ChatGPT'?'Dernier relevé daté':'Ajout manuel')+'</small></a>';
}
function header(title,subtitle,back='#/automations'){return '<a class="back" href="'+h(back)+'">← Retour</a><div class="toprow"><div><div class="quiet">PILOTAGE DES TÂCHES IA</div><h1>'+h(title)+'</h1><p class="muted">'+h(subtitle)+'</p></div></div>'}
function taskRow(t){const m=meta(t),status=t.source==='Fiche manuelle'?'Fiche locale · statut inconnu':'Archive · statut actuel inconnu';
return '<a class="auto-task" href="#/automations/'+enc(t.provider)+'/'+enc(t.uid)+'"><div><strong>'+h(m.title||t.title)+'</strong><small>'+h(m.schedule||'Programmation inconnue')+' · '+h(t.projectName||t.project||'Projet non indiqué')+'</small></div><span class="chip">'+h(status)+'</span></a>';
}
const SCENARIO_CONDITIONS=Object.freeze({overdue:'Tâches en retard',today:'Tâches dues aujourd’hui',critical:'Tâches critiques ouvertes',review:'Missions à vérifier'});
function scenarioDay(date){return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0')}
function scenarioDue(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===value}
function scenarioDraft(input,projects){
 const title=String(input?.title||'').trim(),project=String(input?.project||''),condition=String(input?.condition||''),threshold=Number(input?.threshold);
 if(!title||title.length>100||!project||!projects.some(p=>p.id===project)||!Object.hasOwn(SCENARIO_CONDITIONS,condition)||!Number.isInteger(threshold)||threshold<1||threshold>100)throw Error('Renseigne un titre, un projet précis, une condition et un seuil de 1 à 100.');
 return {title,project,condition,threshold,action:'preview-local-summary',mode:'simulation-only'};
}
function scenarioSimulation(input,state,projects,now=new Date()){
 const draft=scenarioDraft(input,projects);
 if(!state||typeof state!=='object'||Array.isArray(state)||!Number.isFinite(+now)||!Array.isArray(state.actions)||!Array.isArray(state.missions))throw Error('Données locales non vérifiables.');
 const day=scenarioDay(now),scoped=x=>x&&x.project===draft.project&&typeof x.title==='string'&&x.title.trim();
 const open=state.actions.filter(x=>scoped(x)&&['todo','doing','review','blocked'].includes(x.status));
 let rows=[];
 if(draft.condition==='review')rows=state.missions.filter(x=>scoped(x)&&x.status==='review');
 if(draft.condition==='overdue')rows=open.filter(x=>scenarioDue(x.due)&&x.due<day);
 if(draft.condition==='today')rows=open.filter(x=>scenarioDue(x.due)&&x.due===day);
 if(draft.condition==='critical')rows=open.filter(x=>x.priority==='Critique');
 return {draft,at:now.toISOString(),count:rows.length,matched:rows.length>=draft.threshold,titles:rows.slice(0,20).map(x=>String(x.title).slice(0,180)),omitted:Math.max(0,rows.length-20),cost:0,external:false,executed:false};
}
function scenarioRows(){return Array.isArray(local.scenarios)?local.scenarios:[]}
function scenarios(ctx){
 const root=get('#main');
 root.innerHTML=header('Scénarios locaux','Préparer et simuler une condition sans planification ni exécution')+
 localOnlyTag()+'<section class="panel"><h2>Préparer un scénario</h2><p class="muted">Déclencheur : contrôle manuel des données présentes sur cet appareil. Action simulée : afficher un résumé local. Aucun accès aux IA, aucun quota et aucun coût facturé par cette simulation. Impossible de programmer ou d’activer un scénario ici.</p>'+
 '<form id="scenario-form"><label>Nom<input class="field" name="title" maxlength="100" required></label><label>Projet<select class="field" name="project" required><option value="">Choisir un projet</option>'+ctx.projects.map(p=>'<option value="'+h(p.id)+'">'+h(p.name||p.id)+'</option>').join('')+'</select></label><label>Condition<select name="condition" class="field">'+Object.entries(SCENARIO_CONDITIONS).map(([k,v])=>'<option value="'+h(k)+'">'+h(v)+'</option>').join('')+'</select></label><label>Seuil minimum<input type="number" min="1" max="100" step="1" name="threshold" value="1" required class="field"></label><div class="actions"><button type="submit" class="primary">Simuler maintenant</button><button type="button" id="scenario-save">Enregistrer le brouillon</button></div></form><section id="scenario-preview" hidden aria-live="polite"></section></section>'+
 '<section class="panel"><h2>Brouillons enregistrés</h2>'+(scenarioRows().length?scenarioRows().slice(0,100).map(s=>'<article class="auto-task"><div><strong>'+h(s.title)+'</strong><small>'+h(ctx.projects.find(p=>p.id===s.project)?.name||'Projet indisponible')+' · '+h(SCENARIO_CONDITIONS[s.condition]||'Condition inconnue')+' · seuil '+h(s.threshold)+' · simulation uniquement</small></div><div class="actions"><button type="button" data-scenario-load="'+h(s.id)+'">Charger</button><button type="button" data-scenario-delete="'+h(s.id)+'">Supprimer</button></div></article>').join(''):'<p class="empty">Aucun brouillon enregistré.</p>')+'</section>'+
 '<section class="panel"><h2>Historique des simulations</h2><p class="muted">Seuls les compteurs, paramètres et dates sont conservés (30 dernières simulations). Aucun titre de tâche ni résultat privé détaillé.</p>'+
 (Array.isArray(local.scenarioHistory)&&local.scenarioHistory.length?local.scenarioHistory.slice().reverse().slice(0,30).map(s=>'<div class="auto-task"><div><strong>'+h(s.title)+'</strong><small>'+h(s.at)+' · '+h(ctx.projects.find(p=>p.id===s.project)?.name||'Projet indisponible')+' · '+h(SCENARIO_CONDITIONS[s.condition]||'Condition inconnue')+' · '+h(s.count)+' / seuil '+h(s.threshold)+'</small></div><span class="chip">'+(s.matched===true?'Condition satisfaite':'Condition non satisfaite')+' · non exécuté</span></div>').join(''):'<p class="empty">Aucune simulation enregistrée.</p>')+'</section><p id="auto-message" role="status" hidden></p>';
 const form=get('#scenario-form'),preview=get('#scenario-preview');let pending=null;
 const read=()=>scenarioDraft(Object.fromEntries(new FormData(form)),ctx.projects);
 const clear=()=>{pending=null;preview.hidden=true;preview.replaceChildren()};
 form.addEventListener('input',clear);form.addEventListener('change',clear);
 form.onsubmit=e=>{e.preventDefault();clear();try{
  const raw=localStorage.getItem('control-command-v1'),state=raw===null?{actions:[],missions:[]}:JSON.parse(raw);
  const result=scenarioSimulation(read(),state,ctx.projects);pending={result,raw};preview.hidden=false;
  preview.innerHTML='<h3>Résultat de la simulation</h3><p><strong>'+result.count+' élément(s) · seuil '+result.draft.threshold+'</strong> · '+(result.matched?'Condition satisfaite':'Condition non satisfaite')+'</p><p>Action hypothétique : '+(result.matched?'afficher un résumé local':'aucune action')+'. Aucune action exécutée, aucune notification envoyée, aucun quota utilisé.</p>'+
   (result.titles.length?'<ul>'+result.titles.map(t=>'<li>'+h(t)+'</li>').join('')+'</ul>':'')+(result.omitted?'<p>'+result.omitted+' autres éléments comptabilisés.</p>':'')+'<button type="button" id="scenario-history">Conserver le résultat dans l’historique</button>';
  get('#scenario-history').onclick=()=>{try{
   if(!pending||JSON.stringify(read())!==JSON.stringify(pending.result.draft)||localStorage.getItem('control-command-v1')!==pending.raw){clear();return toast('Simulation obsolète : recommence le contrôle.')}
   const {draft,at,count,matched}=pending.result;
   if(commitDraft(()=>{local.scenarioHistory=(Array.isArray(local.scenarioHistory)?local.scenarioHistory:[]).concat({id:'sim-'+Date.now()+'-'+Math.random().toString(36).slice(2),...draft,at,count,matched}).slice(-30)})){scenarios(ctx);toast('Simulation conservée, aucune action exécutée.')}
  }catch(error){toast(error.message)}};
 }catch(error){toast(error.message)}};
 get('#scenario-save').onclick=()=>{try{
  const draft=read();if(scenarioRows().length>=100)return toast('Limite de 100 brouillons atteinte.');
  if(scenarioRows().some(s=>s.title===draft.title&&s.project===draft.project&&s.condition===draft.condition&&s.threshold===draft.threshold))return toast('Ce brouillon existe déjà.');
  if(commitDraft(()=>{local.scenarios=scenarioRows().concat({id:'scenario-'+Date.now()+'-'+Math.random().toString(36).slice(2),...draft})})){scenarios(ctx);toast('Brouillon enregistré, non activable.')}
 }catch(error){toast(error.message)}};
 root.querySelectorAll('[data-scenario-load]').forEach(b=>b.onclick=()=>{try{const draft=scenarioDraft(scenarioRows().find(s=>s.id===b.dataset.scenarioLoad),ctx.projects);for(const key of ['title','project','condition','threshold'])form.elements[key].value=draft[key];clear();form.scrollIntoView({block:'nearest'})}catch(error){toast(error.message)}});
 root.querySelectorAll('[data-scenario-delete]').forEach(b=>b.onclick=()=>{if(!confirm('Supprimer ce brouillon local ? Les simulations déjà enregistrées sont conservées.'))return;if(commitDraft(()=>{local.scenarios=scenarioRows().filter(s=>s.id!==b.dataset.scenarioDelete)})){scenarios(ctx);toast('Brouillon supprimé.')}});
}
function overview(ctx){const root=get('#main');root.innerHTML='<div class="toprow"><div><div class="quiet">CENTRE DE PILOTAGE</div><h1>Automatisations</h1><p class="muted">Tâches par IA · objectifs, contraintes, modèles, conversations et accès direct à la gestion.</p></div>'+l('https://chatgpt.com/scheduled','Ouvrir ChatGPT · Planifiées')+'</div>'+localOnlyTag()+'<section class="panel"><h2>Scénarios et simulations</h2><p class="muted">Préparer des conditions et simuler leurs résultats à la demande, sans activation.</p><a class="button primary" href="#/automations/scenarios">Ouvrir les scénarios locaux</a></section><div class="grid auto-grid">'+activeProviders(ctx).map(p=>cardProvider(ctx,p)).join('')+'</div><section class="panel"><h2>Ce que CONTROL peut gérer</h2><p class="muted">Clique sur une IA pour consulter ses fiches. Les fiches ChatGPT sont des archives datées : leur statut actuel n’est pas connu. Pour Claude, Gemini, Codex et les autres IA, ajoute manuellement les tâches que tu souhaites piloter.</p><p class="muted">Les catégories « modèle » et « quota » restent <strong>non vérifiées</strong> quand le fournisseur ne communique pas le modèle réellement exécuté ou le régime de facturation.</p></section><p id="auto-message" role="status" hidden></p>';}
function provider(ctx,id){const root=get('#main'),p=activeProviders(ctx).find(x=>x.id===id);
if(!p){root.innerHTML=header('IA introuvable','','#/automations');return}
const items=listFor(ctx,id);
root.innerHTML=header('Automatisations · '+id,p.hint)+
 '<div class="auto-topactions">'+l(p.url,'Gérer dans '+id,'button primary')+'<button id="auto-new" class="primary">+ Référencer une automatisation</button></div>'+
 localOnlyTag()+
 '<section class="panel"><div class="sectionhead"><h2>Automatisations enregistrées</h2><span class="chip">'+items.length+' fiche(s)</span></div>'+
 (items.length?items.map(taskRow).join(''):'<p class="empty">Aucune automatisation référencée pour '+h(id)+'. Utilise « Référencer une automatisation » pour ajouter une fiche ou ouvre '+h(id)+' afin de consulter ses tâches réelles.</p>')+'</section>'+
 '<section class="panel hidden" id="auto-new-form"><h2>Nouvelle fiche '+h(id)+'</h2><p class="muted">Cette action crée une fiche de suivi locale, pas une automatisation chez '+h(id)+'.</p>'+
 '<form id="auto-create"><label>Nom de l’automatisation<input name="title" maxlength="100" required class="field" placeholder="Ex. Veille quotidienne"></label>'+
 '<label>Projet associé<select id="auto-project" class="field" name="project"><option value="">Sans projet associé</option>'+ctx.projects.map(x=>'<option value="'+h(x.id)+'">'+h(x.name||x.id)+'</option>').join('')+'</select></label>'+
 '<label>Lien de la tâche ou de sa conversation (facultatif)<input type="url" class="field" name="conversation" placeholder="https://…"></label>'+
 '<button class="primary">Ajouter la fiche</button></form></section><p id="auto-message" role="status" hidden></p>';
get('#auto-new').onclick=()=>get('#auto-new-form').classList.toggle('hidden');
get('#auto-create').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),title=String(f.get('title')||'').trim(),project=String(f.get('project')||''),
  conversation=String(f.get('conversation')||'').trim();
 if(conversation&&!https(conversation)){toast('Lien HTTPS valide nécessaire.');return}
 if(!title)return;
 const uid='manual-'+Date.now()+'-'+Math.floor(Math.random()*1e5);
 if(commitDraft(()=>{local.extra??=[];local.extra.push({uid,provider:id,title,project,projectName:ctx.projects.find(p=>p.id===project)?.name||'',objective:'',rules:'',constraints:'',schedule:'Non renseignée',model:'Non vérifié',usage:'Non vérifié',conversation,snapshotStatus:'unknown',source:'Fiche manuelle'})}))location.hash='#/automations/'+enc(id)+'/'+enc(uid);
 };
}
const field=(label,name,value,extra='')=>'<label>'+h(label)+'<input class="field" name="'+h(name)+'" maxlength="2000" value="'+h(value||'')+'" '+extra+'></label>';
const area=(label,name,value)=>'<label>'+h(label)+'<textarea class="field" name="'+h(name)+'" rows="4" maxlength="20000">'+h(value||'')+'</textarea></label>';
function detail(ctx,id,uid){const task=listFor(ctx,id).find(t=>t.uid===uid),root=get('#main');if(!task){root.innerHTML=header('Fiche introuvable','','#/automations/'+enc(id));return}
const p=activeProviders(ctx).find(x=>x.id===id),m=meta(task),project=ctx.projects.find(x=>x.id===(m.project||task.project));const conversation=m.conversation||ctx.state?.[m.project||task.project]?.projectUrl||'';
const date=task.verified_at?new Date(task.verified_at).toLocaleString('fr-FR'):'Non datée';
const usage=m.usage||'Non vérifié';const model=m.model||'Non vérifié';
root.innerHTML=header(m.title,'Fiche '+id+' · '+(task.source||'Saisie manuelle'),'#/automations/'+enc(id))+
 '<div class="auto-topactions">'+l(conversation,'Conversation / projet','button')+l(m.manageUrl||p?.url||'','Gérer réellement dans '+id,'button primary')+'</div>'+
 localOnlyTag()+'<section class="panel"><h2>Fiche de l’automatisation</h2>'+
 '<div class="auto-facts">'+[
 ['IA',id],['Projet',project?.name||m.projectName||'Non associé'],['Dernier contrôle',date],
 ['État','Statut actuel non vérifié chez le fournisseur'],
 ['Fréquence',m.schedule||'Non renseignée'],['Modèle IA',model],['Type d’utilisation / quotas',usage],
 ['Conversation associée',conversation?'Lien renseigné':'Non reliée']
 ].map(([a,b])=>'<div><span class="muted">'+h(a)+'</span><strong>'+h(b)+'</strong></div>').join('')+'</div>'+
 '<h3>Objectif</h3><p class="auto-text">'+h(m.objective||'Non renseigné')+'</p>'+
 '<h3>Règles</h3><p class="auto-text">'+h(m.rules||'Non renseignées')+'</p>'+
 '<h3>Contraintes</h3><p class="auto-text">'+h(m.constraints||'Non renseignées')+'</p></section>'+
 '<section class="panel"><div class="sectionhead"><h2>Préparer une modification</h2><span class="chip">Brouillon local</span></div><p class="muted">Modifier cette fiche n’édite pas la tâche réelle. Pour appliquer le changement, copie les nouvelles consignes puis ouvre sa page officielle dans '+h(id)+'.</p>'+
 '<form id="auto-edit">'+
 field('Titre','title',m.title)+field('Fréquence / déclencheur','schedule',m.schedule)+
 area('Objectif','objective',m.objective)+area('Règles','rules',m.rules)+area('Contraintes','constraints',m.constraints)+
 field('Modèle sélectionné / constaté (si connu)','model',m.model||'Non vérifié')+
 '<label>Type d’utilisation / quotas<select class="field" name="usage">'+['Non vérifié','Modèle ou outil à quota limité','Mode autorisé sans quota partagé identifié','API facturée à l’usage','Quotas partagés interdits (selon les consignes)','Autre — à vérifier'].map(v=>'<option '+(usage===v?'selected':'')+'>'+h(v)+'</option>').join('')+'</select></label>'+
 field('URL de la conversation ou de la tâche','conversation',m.conversation||'', 'type="url" placeholder="https://…"')+
 field('Lien direct de gestion chez '+id+' (si connu)','manageUrl',m.manageUrl||'', 'type="url" placeholder="https://…"')+
 '<div class="actions"><button class="primary">Enregistrer le brouillon</button><button type="button" id="auto-copy">Copier la demande de modification</button></div></form>'+
 '<p class="muted">L’application n’envoie aucune commande de mise à jour à l’IA. Ne stocke pas ici de clé, mot de passe ou information confidentielle.</p></section>'+
 '<section class="panel"><h2>Accéder aux outils associés</h2><div class="actions">'+
 (project?'<a class="button" href="#/project/'+enc(project.id)+'/ai">Espaces IA du projet</a>':'')+
 (project?'<a class="button" href="#/project/'+enc(project.id)+'/pilot">Gestion du projet</a>':'')+
 l(p?.url,'Ouvrir '+id)+'</div></section><p id="auto-message" role="status" hidden></p>';
const form=get('#auto-edit');
function values(){const f=new FormData(form);const out={};for(const [k,v] of f.entries())out[k]=String(v).trim();return out}
form.onsubmit=e=>{e.preventDefault();const v=values();for(const k of ['conversation','manageUrl'])if(v[k]&&!https(v[k]))return toast('Lien HTTPS invalide pour '+k);if(commitDraft(()=>{local.edits??={};local.edits[uid]=v}))toast('Brouillon enregistré ici, PAS dans '+id+'.')};
get('#auto-copy').onclick=async()=>{const v=values();const draft='DEMANDE DE MODIFICATION — '+id+'\nAutomatisation : '+(v.title||task.title)+'\nFréquence : '+v.schedule+'\nProjet : '+(project?.name||'Non associé')+'\nModèle souhaité/indiqué : '+v.model+'\nType d’utilisation : '+v.usage+'\nObjectif :\n'+v.objective+'\nRègles :\n'+v.rules+'\nContraintes :\n'+v.constraints+'\n\nIMPORTANT : vérifier l’automatisation existante et ses limites, ne pas créer de doublon. Appliquer uniquement après mon approbation explicite et ne jamais engager de dépense.';try{await navigator.clipboard.writeText(draft);toast('Demande copiée. Ouvre ensuite '+id+' pour modifier réellement la tâche.')}catch{toast('Impossible de copier automatiquement : vérifie les permissions du navigateur.')}};
}
async function ensure(){if(fetched)return;if(!fetching)fetching=fetch('./data/automations.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('missing');return r.json()}).then(d=>{if(Array.isArray(d.tasks))seeded=d.tasks.filter(x=>x.active_at_last_check===true).map(t=>({...t,uid:'chatgpt-'+t.id,provider:'ChatGPT',project:t.id,projectName:t.projectName||t.title,snapshotStatus:'unknown',verified_at:d.verified_at,source:'Archive datée'}));fetched=true}).catch(()=>{seeded=[];fetched=true}).finally(()=>{fetching=null});await fetching;}
async function render(ctx){const hash=decodeURIComponent(location.hash.slice(1)),parts=hash.split('/').filter(Boolean);if(parts[0]!=='automations')return;local=getLocal();if(parts.length===2&&parts[1]==='scenarios')return scenarios(ctx);get('#main').innerHTML='<p class="muted">Chargement du registre d’automatisations…</p>';await ensure();if(decodeURIComponent(location.hash.slice(1))!==hash)return;
if(parts.length===1)return overview(ctx);
if(parts.length===2)return provider(ctx,parts[1]);
return detail(ctx,parts[1],parts.slice(2).join('/'));
}
window.CONTROL_AUTOMATIONS={render};
})();
