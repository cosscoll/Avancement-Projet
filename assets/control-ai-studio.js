/* CONTROL AI Studio — opt-in local archive + memory + personalized small-model agents. */
(()=>{'use strict';
const core=window.CONTROL_AI_STUDIO_CORE;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mount(root,adapter={}){
 if(!root||!core)return;
 window.CONTROL_AI_STUDIO?.unmount?.(root);
 const storage=adapter.storage||localStorage,loaded=core.read(storage);
 let db=loaded.state,raw=loaded.raw,blocked=loaded.error,tab='accounts',preview=null,query='',selectedImport=null,selectedAgent=null,selectedThread=null,editingMemoryId=null,memoryDraft=null,restoreDraft=null,threadQuery='',threadProject='',threadPage=0,highlightedMessageIndex=-1;
 let archiveProvider='',archivePage=0,archiveFocus=null;
 let worker=null,ready=false,loading=false,generating=false,disposed=false,requestId=0,pending=null,lastContext=null,importGeneration=0,studioRestoreGeneration=0;
 const projects=[{id:'general',name:'Tous mes projets'},...(adapter.projects||[]).filter(x=>x&&typeof x.id==='string'&&typeof x.name==='string')];
 const $=s=>root.querySelector(s);
 const contextChoices=new Map();
 const threadSearchSession=core.createThreadSearcher();
 const choiceKey=(agent,thread)=>agent.id+':'+thread.id;
 const policyFor=(agent,thread)=>core.contextPolicy(contextChoices.get(choiceKey(agent,thread)));
 const clearShare=()=>{const share=$('#as-share-context');if(share){share.hidden=true;$('#as-share-text').value='';$('#as-share-approve').checked=false;$('#as-share-copy').disabled=true}};
 const notify=(value,error=false)=>{const el=$('[data-as-status]');if(el){el.textContent=value;el.dataset.error=String(error)}};
 function commit(change){
  if(blocked){notify(blocked,true);return false}
  const copy=structuredClone(db);
  try{change(copy);const next=core.write(storage,copy,raw);db=copy;threadSearchSession.clear();raw=next;lastContext=null;contextChoices.clear();return true}
  catch(e){notify(String(e?.message||'Enregistrement impossible.'),true);return false}
 }

 // Unsaved messages stay in the current browser tab, not in agents or remote APIs.
 const DRAFT_PREFIX='control-ai-studio-draft-v1:';
 const draftCache=new Map();
 let draftPersistent=true;
 const draftStorage=(()=>{try{return window.sessionStorage}catch{draftPersistent=false;return null}})();
 const draftKey=(agentId,threadId)=>DRAFT_PREFIX+agentId+':'+threadId;
 function readDraft(agentId,threadId){
  const key=draftKey(agentId,threadId);
  if(draftCache.has(key))return draftCache.get(key);
  try{const value=String(draftStorage?.getItem(key)||'').slice(0,1400);if(value)draftCache.set(key,value);return value}
  catch{draftPersistent=false;return ''}
 }
 function clearDraft(agentId,threadId){
  const key=draftKey(agentId,threadId);draftCache.delete(key);
  try{draftStorage?.removeItem(key)}catch{draftPersistent=false}
 }
 function saveDraft(agentId,threadId,value){
  const next=String(value||'').slice(0,1400);
  if(!next){clearDraft(agentId,threadId);return}
  const key=draftKey(agentId,threadId);draftCache.set(key,next);
  try{if(!draftStorage)throw Error('Stockage indisponible');draftStorage.setItem(key,next)}
  catch{draftPersistent=false}
 }
 function clearStudioDrafts(){
  draftCache.clear();
  try{if(!draftStorage)return;for(let i=draftStorage.length-1;i>=0;i--){
   const key=draftStorage.key(i);if(key?.startsWith(DRAFT_PREFIX))draftStorage.removeItem(key)
  }}catch{draftPersistent=false}
 }
 const option=(id,name,selected)=>'<option value="'+esc(id)+'" '+(selected?'selected':'')+'>'+esc(name)+'</option>';
 const providers=[['chatgpt','ChatGPT','Exporter depuis Paramètres → Contrôles des données.','https://help.openai.com/en/articles/7260999-how-do-i-export-my-chatgpt-history-and-data'],['claude','Claude','Exporter ses conversations depuis les paramètres du compte.','https://support.claude.com/en/articles/9450526-how-can-i-export-my-claude-data'],['gemini','Gemini','Exporter ses données depuis Google Takeout (certaines archives ne contiennent que les prompts).','https://takeout.google.com/']];
 
const officialConnections=[
 {id:'chatgpt',name:'ChatGPT',mark:'G',method:'Sign in with ChatGPT',state:'Accès partenaire à configurer',body:'La connexion sur un site exige une autorisation OpenAI pour CONTROL. Elle ne permet pas de lire tes anciens chats ni les mémoires.',url:'https://developers.openai.com/siwc/website'},
 {id:'claude',name:'Claude',mark:'C',method:'Claude.ai et Claude API sont distincts',state:'Compte personnel non connectable',body:'Anthropic ne permet pas aux sites tiers de réutiliser ta connexion Claude.ai. Une clé API Console ne donne pas accès à tes anciens chats.',url:'https://code.claude.com/docs/en/legal-and-compliance'},
 {id:'gemini',name:'Gemini',mark:'✦',method:'Authentification Google et Gemini API',state:'Client OAuth à configurer',body:'Un client OAuth Google est nécessaire. Même une fois connecté, il ne donne pas automatiquement accès aux anciennes conversations Gemini.',url:'https://ai.google.dev/gemini-api/docs/oauth'}
];
function accountsPanel(){
 return '<section class="as-connect-intro"><div><span class="as-overline">CONNEXIONS OFFICIELLES</span><h2>Connecter mes IA</h2><p>Un seul espace pour tes assistants. Les connexions seront activées seulement lorsqu’elles seront réellement autorisées. Aucun fichier à importer pour créer un agent.</p></div><span class="as-connect-counter">0 compte lié</span></section>'+
 '<div class="as-provider-grid">'+officialConnections.map(p=>
  '<article class="as-connect-card" data-as-account="'+p.id+'"><div class="as-connect-heading"><span class="as-connect-logo as-connect-logo-'+p.id+'">'+p.mark+'</span><div><h3>'+p.name+'</h3><span class="as-connect-unlinked">Non connecté</span></div></div>'+
  '<p class="as-connect-method">'+p.method+'</p><p class="as-connect-status">'+p.state+'</p><p class="as-connect-description">'+p.body+'</p>'+
  '<button type="button" disabled aria-label="Connexion '+p.name+' non disponible pour CONTROL">Connexion non disponible</button>'+
  '<a href="'+p.url+'" target="_blank" rel="noopener noreferrer">Conditions officielles de connexion</a></article>'
 ).join('')+'</div>'+
 '<section class="as-card as-connect-plan"><span class="as-overline">PROCHAINES ÉTAPES</span><h2>Activation de vraies connexions</h2><p>CONTROL doit d’abord disposer de comptes sécurisés, de clients OAuth enregistrés et de callbacks vérifiés. Les permissions pour l’identité, la génération IA et les anciennes conversations sont distinctes. Aucune connexion n’est simulée.</p><div class="as-connect-actions"><button type="button" class="as-primary" data-as-action="go-agents">Créer un assistant maintenant</button><button type="button" data-as-action="show-archives">Archives (facultatif)</button></div></section>';
}
function journey(){
  if(db.agents.length)return '';
  return '<section class="as-journey" aria-labelledby="as-journey-title"><div class="as-journey-head"><span class="as-overline">DÉMARRAGE GUIDÉ</span><h2 id="as-journey-title">Créer mon premier assistant</h2><p>Avance à ton rythme : importer des conversations et créer des mémoires sont facultatifs. Rien n’est envoyé à un fournisseur IA.</p></div>'+
   '<div class="as-journey-grid">'+
   '<button type="button" data-as-tab="imports" class="as-journey-step"><span class="as-journey-number">1</span><strong>Ajouter mes conversations</strong><small>'+(db.imports.length?db.imports.length+' conversation(s) importée(s)':'Facultatif · importer un fichier exporté')+'</small></button>'+
   '<button type="button" data-as-tab="memories" class="as-journey-step"><span class="as-journey-number">2</span><strong>Choisir mes mémoires</strong><small>'+(db.memories.length?db.memories.length+' mémoire(s) approuvée(s)':'Facultatif · sélectionner les informations utiles')+'</small></button>'+
   '<button type="button" data-as-tab="agents" class="as-journey-step as-journey-main"><span class="as-journey-number">3</span><strong>Créer mon assistant</strong><small>Rôle, projet et sources autorisées</small></button></div>'+
   '<p class="as-journey-footnote">Les anciennes conversations ne sont disponibles que si tu les importes toi-même. Aucun compte ChatGPT, Claude ou Gemini n’est connecté.</p></section>';
}
const stats=()=>'<div class="as-metrics"><div><strong>'+db.imports.length+'</strong><span>Conversations importées</span></div><div><strong>'+db.memories.length+'</strong><span>Mémoires approuvées</span></div><div><strong>'+db.agents.length+'</strong><span>Agents créés</span></div></div>';
 function header(){return '<div class="as-heading"><div><span class="as-kicker">CONTROL / ESPACE IA</span><h1>Comptes IA & agents</h1><p>Connexion des fournisseurs et assistants personnalisés.</p></div><span class="as-local-tag">Mode local</span></div>'+
 '<div class="as-notice"><strong>Situation actuelle :</strong> aucun compte externe ChatGPT, Claude ou Gemini n’est relié à CONTROL. Les agents locaux restent utilisables sans compte externe. Aucune synchronisation native, aucun quota Work/Codex et aucune dépense.</div>'+
 '<div class="as-steps"><button data-as-tab="accounts" aria-current="'+(tab==='accounts'?'page':'false')+'">Connexions IA</button><button data-as-tab="agents" aria-current="'+(tab==='agents'?'page':'false')+'">Mes agents</button><button data-as-tab="memories" aria-current="'+(tab==='memories'?'page':'false')+'">Mémoires</button><button data-as-tab="imports" aria-current="'+(tab==='imports'?'page':'false')+'">Archives (facultatif)</button></div>';
 }
 function importPanel(){
  const search=core.searchArchives(db,query,archiveProvider),list=search.results;
  return '<div class="as-two"><section class="as-card"><div class="as-card-head"><span class="as-overline">IMPORTATION</span><h2>Mes comptes IA</h2><p>Récupère l’archive officielle, puis choisis le fichier JSON ou TXT.</p></div><div class="as-providers">'+providers.map(([id,title,description,url])=>'<div class="as-provider"><div class="as-provider-icon">'+(id==='chatgpt'?'G':id==='claude'?'C':'✦')+'</div><div><strong>'+title+'</strong><p>'+esc(description)+'</p><a href="'+url+'" target="_blank" rel="noopener noreferrer">Comment exporter ↗</a></div></div>').join('')+'</div>'+
 '<form id="as-import-form"><label for="as-provider">Compte d’origine</label><select id="as-provider" required>'+providers.map(([id,title])=>option(id,title,false)).join('')+'</select><label for="as-file">Archive à importer (JSON ou TXT, 9 Mo max.)</label><input type="file" id="as-file" accept=".json,.txt,application/json,text/plain" required><button class="as-primary" type="submit">Analyser le fichier</button></form><p class="as-small">Les fichiers ZIP doivent être décompressés au préalable. Les photos, pièces jointes et certaines informations natives ne sont pas importées.</p></section>'+
 '<section class="as-card"><div class="as-card-head"><span class="as-overline">PRÉVISUALISATION</span><h2>Vérifier avant d’importer</h2></div>'+(preview?'<div class="as-preview"><strong>'+preview.rows.length+' conversation(s) reconnue(s)</strong><p>'+preview.rows.reduce((n,r)=>n+r.messages.length,0)+' messages textuels · '+esc(preview.provider)+'</p><div class="as-import-selection" role="group" aria-label="Choisir les conversations à conserver">'+preview.rows.map(c=>'<label class="as-import-choice"><input type="checkbox" data-as-import-choice="'+esc(c.id)+'" '+(preview.selectedIds.includes(c.id)?'checked':'')+'><span><strong>'+esc(c.title)+'</strong><small>'+c.messages.length+' messages · '+esc(c.provider)+'</small></span></label>').join('')+'</div><p class="as-small">Aucune conversation n’est sélectionnée par défaut. Seules les conversations cochées seront enregistrées sur cet appareil, sans chiffrement.</p><label class="as-consent"><input type="checkbox" id="as-import-consent" '+(preview.consent?'checked':'')+'> J’autorise l’enregistrement local des conversations sélectionnées et comprends que ces données ne sont pas chiffrées.</label><button class="as-primary" data-as-action="confirm-import">Importer la sélection</button><button data-as-action="cancel-import">Annuler</button></div>':'<div class="as-empty"><span>↥</span><strong>Aucun fichier analysé</strong><p>Le contenu sera contrôlé avant tout enregistrement local.</p></div>')+'</section></div>'+
 '<section class="as-card"><div class="as-list-header"><div><span class="as-overline">BIBLIOTHÈQUE</span><h2>Mes conversations <span class="as-count">'+db.imports.length+'</span></h2></div><div class="as-archive-filters"><input id="as-search" type="search" maxlength="120" placeholder="Rechercher dans les conversations" value="'+esc(query)+'" aria-label="Rechercher des conversations"><label>Fournisseur<select id="as-archive-provider">'+option('','Tous',archiveProvider==='')+providers.map(([id,name])=>option(id,name,archiveProvider===id)).join('')+'</select></label></div></div><p class="as-small" role="status">'+search.total+' conversation(s) correspondante(s)'+(search.total>list.length?' · '+list.length+' affichée(s)':'')+'</p>'+(list.length?'<div class="as-records">'+list.map(c=>'<article class="as-record"><div><span class="as-source">'+esc(c.provider)+'</span><strong>'+esc(c.title)+'</strong><small>'+c.messageCount+' messages · import local'+(c.hitCount?' · '+c.hitCount+' message(s) correspondant(s)':'')+'</small></div><div class="as-record-actions"><button data-as-view="'+esc(c.id)+'" '+(c.firstIndex!==null?'data-as-view-index="'+c.firstIndex+'"':'')+'>'+(c.firstIndex!==null?'Lire le premier résultat':'Lire')+'</button><button data-as-create-memory="'+esc(c.id)+'">Créer une mémoire</button><button data-as-source-agent="'+esc(c.id)+'">Créer un agent</button><button class="as-danger" data-as-delete-import="'+esc(c.id)+'" aria-label="Supprimer cette conversation">Supprimer</button></div></article>').join('')+'</div>':'<p class="as-emptytext">Aucune conversation correspondante. Importe un fichier pour commencer.</p>')+'</section>'+
 (selectedImport?(()=>{const c=db.imports.find(x=>x.id===selectedImport),windowed=core.archiveWindow(db,selectedImport,archivePage,archiveFocus);return c&&windowed?'<section class="as-card" id="as-reader"><div class="as-list-header"><div><span class="as-overline">LECTURE · '+esc(c.provider)+'</span><h2>'+esc(c.title)+'</h2></div><button data-as-action="close-reader">Fermer</button></div><div class="as-reader-pages" aria-label="Pages de la conversation"><button type="button" data-as-archive-page="'+(windowed.page-1)+'" '+(windowed.page===0?'disabled':'')+'>Précédents</button><span>Messages '+(windowed.start+1)+'–'+windowed.end+' sur '+windowed.total+' · page '+(windowed.page+1)+' / '+windowed.pages+'</span><button type="button" data-as-archive-page="'+(windowed.page+1)+'" '+(windowed.page===windowed.pages-1?'disabled':'')+'>Suivants</button></div><div class="as-transcript">'+windowed.rows.map(m=>'<div class="as-bubble '+(m.role==='user'?'as-user':'as-assistant')+(m.index===archiveFocus?' as-found-message':'')+'" data-as-archive-message="'+m.index+'" tabindex="-1"><span>Message '+(m.index+1)+' · '+(m.role==='user'?'Utilisateur':'Assistant')+'</span><p>'+esc(m.content)+'</p><button type="button" class="as-extract-button" data-as-extract-memory="'+esc(c.id)+'" data-as-extract-index="'+m.index+'">Proposer comme mémoire</button></div>').join('')+'</div><p class="as-small">80 messages par page. Les archives restent consultables uniquement sur cet appareil.</p></section>':''})():'');
 }
 
function memoryPanel(){
 const editing=db.memories.find(m=>m.id===editingMemoryId);
 return '<div class="as-two"><section class="as-card"><div class="as-card-head"><span class="as-overline">MÉMOIRE CONTRÔLÉE</span><h2>'+(editing?'Modifier la mémoire':'Ajouter une mémoire')+'</h2><p>Les corrections sont immédiatement réutilisées dans les prochaines conversations des agents concernés.</p></div>'+
 (memoryDraft&&!editing?'<div class="as-memory-draft" role="note"><strong>Extrait à vérifier</strong><p>Source : '+esc(memoryDraft.provider)+' · '+esc(memoryDraft.conversationTitle)+' · message '+(memoryDraft.sourceMessageIndex+1)+' ('+(memoryDraft.sourceRole==='user'?'utilisateur':'assistant')+'). Relis et corrige ce texte avant de l’approuver.'+(memoryDraft.truncated?' Le texte original dépasse 1 600 caractères : le brouillon est raccourci.':'')+'</p></div>':'')+
 '<form id="as-memory-form"><label for="as-memory-title">Titre de la mémoire</label><input required id="as-memory-title" maxlength="100" value="'+esc(editing?.title||memoryDraft?.title||'')+'" placeholder="Ex. Positionnement de mon entreprise">'+
 '<label for="as-memory-project">Périmètre</label><select id="as-memory-project" '+(editing?'disabled':'')+'>'+projects.map(p=>option(p.id,p.name,p.id===(editing?.projectId||'general'))).join('')+'</select>'+
 '<label for="as-memory-source">Source facultative</label><select id="as-memory-source" '+(editing?'disabled':'')+'>'+option('','Sans conversation source',!(editing?.conversationId||selectedImport))+db.imports.map(c=>option(c.id,c.provider+' · '+c.title,(editing?.conversationId||selectedImport)===c.id)).join('')+'</select>'+
 '<label for="as-memory-document">Document source (facultatif)</label><input id="as-memory-document" maxlength="140" '+(editing||memoryDraft?'disabled':'')+' value="'+esc(editing?.documentSource||'')+'" placeholder="Ex. Cahier des charges v2, page 3"><p class="muted">Pour un extrait documentaire, indique son titre et éventuellement sa page ou version, choisis un projet précis et colle uniquement le passage autorisé. Aucun fichier externe n’est lu.</p>'+
 '<label for="as-memory-content">Informations approuvées</label><textarea id="as-memory-content" maxlength="1600" rows="6" required>'+esc(editing?.content||memoryDraft?.content||'')+'</textarea>'+
 (memoryDraft&&!editing?'<label class="as-consent"><input id="as-memory-approve" type="checkbox" required> J’ai relu cet extrait et j’approuve son utilisation comme mémoire.</label>':'')+'<label class="as-consent" id="as-document-consent-wrap" '+(editing?.documentSource?'':'hidden')+'><input id="as-document-consent" type="checkbox"> J’ai relu cet extrait documentaire et j’autorise son utilisation par les assistants sélectionnés de ce projet.</label><button class="as-primary" type="submit">'+(editing?'Enregistrer les corrections':'Enregistrer cette mémoire')+'</button>'+(editing?'<button type="button" data-as-action="cancel-memory-edit">Annuler</button>':'')+'</form></section>'+
 '<section class="as-card"><div class="as-card-head"><span class="as-overline">CONTRÔLE</span><h2>Mes mémoires · '+db.memories.length+'</h2></div>'+
 (db.memories.length?db.memories.map(m=>'<article class="as-memory"><span class="as-source">'+esc(projects.find(x=>x.id===m.projectId)?.name||m.projectId)+'</span><strong>'+esc(m.title)+'</strong><small>Version '+(Math.max(1,Number(m.version)||1))+' · '+(m.conversationId?(()=>{const source=db.imports.find(c=>c.id===m.conversationId);return source?esc(source.provider+' · '+source.title+(Number.isInteger(m.sourceMessageIndex)?' · message '+(m.sourceMessageIndex+1)+' ('+(m.sourceRole==='user'?'utilisateur':'assistant')+')':' · discussion entière')):'Source supprimée'})():m.documentSource?'Extrait documentaire déclaré · '+esc(m.documentSource):'Sans archive source')+'</small><p>'+esc(m.content)+'</p><div class="as-inline-actions"><button data-as-edit-memory="'+esc(m.id)+'">Modifier</button><button data-as-delete-memory="'+esc(m.id)+'" class="as-danger">Révoquer et supprimer</button></div></article>').join(''):'<div class="as-empty">Aucune mémoire approuvée.</div>')+'</section></div>';
}

 function threadSearchResults(){
 let search=threadSearchSession.search(db,threadQuery,20,threadProject||null,threadPage*20);
 const pages=Math.max(1,Math.ceil(search.total/20));
 if(threadPage>=pages){threadPage=pages-1;search=threadSearchSession.search(db,threadQuery,20,threadProject||null,threadPage*20)}
 const projectsById=new Map(projects.map(p=>[p.id,p.name]));
 if(search.needsMore)return '';
 return '<div class="as-thread-results" role="region" aria-label="Résultats de recherche">'+
  '<p class="as-thread-results-count" role="status" aria-live="polite">'+search.total+' discussion(s) correspondante(s)'+(search.total>0?' · '+(threadPage*20+1)+'–'+(threadPage*20+search.results.length)+' affichées':'')+'</p>'+
  (search.results.length?search.results.map(hit=>
   '<button type="button" class="as-thread-hit" data-as-jump-agent="'+esc(hit.agentId)+'" data-as-jump-thread="'+esc(hit.threadId)+'" data-as-jump-message="'+hit.messageIndex+'">'+
   '<strong>'+esc(hit.threadName)+'</strong><small>'+esc(hit.agentName)+' · '+esc(projectsById.get(hit.projectId)||hit.projectId||'Projet')+'</small>'+
   '<span>'+esc(hit.excerpt)+'</span></button>').join(''):
   '<p class="as-thread-results-empty">Aucune discussion correspondante dans ce périmètre.</p>')+'</div>'+(pages>1?'<nav class="as-search-pages" aria-label="Pages des résultats"><button type="button" data-as-search-page="prev" '+(threadPage===0?'disabled':'')+'>Précédent</button><span role="status">Page '+(threadPage+1)+' / '+pages+'</span><button type="button" data-as-search-page="next" '+(threadPage+1>=pages?'disabled':'')+'>Suivant</button></nav>':'');
}
function threadSearchPanel(){
 const scopes=new Map(projects.map(p=>[p.id,p.name]));
 for(const a of db.agents)if(!scopes.has(a.projectId))scopes.set(a.projectId,'Projet local : '+a.projectId);
 if(threadProject&&!scopes.has(threadProject))threadProject='';
 return '<section class="as-thread-search" aria-label="Rechercher dans les discussions locales">'+
  '<div class="as-thread-search-title"><div><strong>Retrouver une discussion</strong><small>Recherche locale, sans connexion externe. Choisis le projet à consulter.</small></div></div>'+
  '<label class="as-search-scope" for="as-thread-project">Périmètre de recherche <select id="as-thread-project">'+option('','Tous les projets',!threadProject)+[...scopes].map(([id,name])=>option(id,id==='general'?'Général (sans projet spécifique)':name,id===threadProject)).join('')+'</select></label>'+
  '<div class="as-thread-search-controls"><label for="as-thread-search-input" class="as-sr-only">Chercher un message ou un titre</label>'+
  '<input id="as-thread-search-input" type="search" maxlength="100" autocomplete="off" placeholder="Rechercher un message, une décision…" value="'+esc(threadQuery)+'">'+
  '<button type="button" data-as-action="clear-thread-search" '+(!threadQuery?'disabled':'')+'>Effacer</button></div>'+
  '<div id="as-thread-results">'+threadSearchResults()+'</div></section>';
}
function contextPreview(agent,thread,question=readDraft(agent.id,thread.id)){
 const policy=policyFor(agent,thread),report=core.contextReport(db,agent,question,policy),history=core.contextHistory(thread,policy);
 return '<p><strong>'+report.memoriesIncluded+' / '+report.memoriesSelected+' mémoires</strong> et <strong>'+report.sourcesIncluded+' / '+report.sourcesSelected+' archives</strong> incluses.</p><p>'+(report.selectionMode==='question'?'Classement lexical selon la question en cours.':'Ordre des sources sélectionnées, faute de question suffisamment précise.')+'</p>'+
  '<p>'+report.memoriesExcluded+' mémoire(s) et '+report.sourcesExcluded+' archive(s) écartées par tes choix ou le filtre de pertinence. '+history.length+' message(s) d’historique récent transmis au modèle local (hors texte copiable).</p>'+
  (policy.relevantOnly&&!report.memoriesIncluded&&!report.sourcesIncluded?'<p role="note">Aucune source correspondante incluse. Le filtre lexical ne prouve pas l’absence d’information utile.</p>':'')+
  (report.memoriesOmitted||report.sourcesOmitted?'<p role="note">Certaines sources sélectionnées ne tiennent pas dans le contexte limité.</p>':'')+
  (report.instructionsTruncated?'<p role="note">Les instructions dépassent la limite de 620 caractères réellement inclus : elles sont raccourcies.</p>':'')+'<pre tabindex="0">'+esc(report.text)+'</pre>'+historyPreview(history)+'<p>Ce texte est le contexte prévu. Il ne prouve pas que le modèle utilise correctement une source. Aucun envoi à ChatGPT, Claude ou Gemini.</p>';
}
function historyPreview(history){
 return '<section class="as-history-preview" aria-label="Historique exact préparé"><h4>Historique transmis au modèle local</h4><p class="as-small">Non inclus dans la copie du contexte. Au plus 8 messages récents, limités à 1 100 caractères chacun. Relis ces extraits avant d’envoyer.</p>'+ (history.length?'<ol>'+history.map(m=>'<li><strong>'+ (m.role==='user'?'Utilisateur':'Assistant')+'</strong><pre tabindex="0">'+esc(m.content)+'</pre></li>').join('')+'</ol>':'<p role="status">Aucun message d’historique transmis pour cette question.</p>')+'</section>';
}
// The preview is optional and can contain private text. Build it only while
// expanded, using the current draft and policy; sending and sharing compute
// their own exact payload and never depend on this presentation.
function updateNextContextPreview(){
 const panel=$('#as-next-context'),pane=panel?.querySelector('.as-context-preview-inner');
 if(!pane)return;
 if(!panel.open){pane.replaceChildren();return}
 const current=db?.agents.find(a=>a.id===selectedAgent),thread=current?.threads.find(t=>t.id===selectedThread);
 if(!current||!thread){pane.replaceChildren();return}
 pane.innerHTML=contextPreview(current,thread,$('#as-chat-message')?.value??readDraft(current.id,thread.id));
}
function contextControls(agent,thread){
 const policy=policyFor(agent,thread);
 return '<fieldset class="as-context-controls"><legend>Pour la prochaine question uniquement</legend>'+[['memories','Mémoires approuvées'],['archives','Archives autorisées'],['history','Historique récent de ce fil'],['relevantOnly','Sources correspondant aux mots de la question uniquement']].map(([key,label])=>'<label class="as-check"><input type="checkbox" data-as-context-choice="'+key+'" '+(policy[key]?'checked':'')+'>'+label+'</label>').join('')+'<p class="as-small">Ces choix ne modifient pas les sources permanentes. Ils reviennent aux valeurs habituelles après un envoi ou un changement enregistré. Les anciennes réponses peuvent contenir des informations privées : décoche l’historique pour ne pas les transmettre.</p></fieldset>';
}
function messageContextPanel(agent,message){
 const report=core.receiptDetails(db,agent,message.contextReceipt);
 if(!report)return '';
 const rows=[...report.memories.map(m=>esc(m.title)+' · v'+m.version+(m.changed?' (version modifiée depuis)':'')),...report.archives.map(c=>esc(c.title)+(c.provider?' · '+esc(c.provider):'')+' · '+(c.available?c.messageIndices.map(i=>'<button type="button" data-as-receipt-archive="'+esc(c.id)+'" data-as-receipt-index="'+i+'">Message '+(i+1)+'</button>').join(' '):'message(s) '+c.messageIndices.map(i=>i+1).join(', ')))];
 return '<details class="as-message-receipt"><summary>Sources incluses dans cette réponse</summary><div>'+(rows.length?'<ul>'+rows.map(r=>'<li>'+r+'</li>').join('')+'</ul>':'<p>Aucune mémoire ou archive incluse.</p>')+'<p>'+report.memoriesOmitted+' mémoire(s) et '+report.archivesOmitted+' archive(s) non incluses faute de place.'+(report.selection?' '+report.selection.memoriesExcluded+' mémoire(s), '+report.selection.archivesExcluded+' archive(s) écartées ; '+report.selection.historyCount+' message(s) du fil transmis.':'')+(report.configChanged?' Configuration modifiée depuis cette réponse.':'')+(report.instructionsTruncated?' Instructions raccourcies.':'')+'</p><small>Trace du contexte préparé, pas preuve de son utilisation par le modèle. Les sources révoquées restent inaccessibles.</small></div></details>';
}
function lastContextPanel(agent,thread){
 if(!lastContext||lastContext.agentId!==agent.id||lastContext.threadId!==thread.id)return '';
 const rows=[...lastContext.report.includedMemories,...lastContext.report.includedSources];
 return '<details class="as-context-preview" id="as-last-context"><summary>Sources incluses dans le dernier prompt local</summary><div class="as-context-preview-inner">'+(rows.length?'<ul>'+rows.map(row=>'<li>'+esc(row.title)+(row.documentSource?' · '+esc(row.documentSource):row.provider?' · '+esc(row.provider):'')+'</li>').join('')+'</ul>':'<p>Aucune mémoire ni archive incluse.</p>')+'<p>Trace temporaire de cette session, pas une citation ni une preuve de consultation du document. Le modèle peut ignorer ces données.</p></div></details>';
}
function handoffPanel(){
 return '<section id="as-handoff-panel" class="as-context-preview as-handoff" hidden aria-label="Préparer un relais entre assistants"><h3>Transmettre une réponse à un autre assistant</h3><p class="as-small">Même projet uniquement. Seul l’extrait ci-dessous sera placé dans un brouillon modifiable, sans sources privées ajoutées automatiquement, sans envoi et sans génération.</p><label for="as-handoff-agent">Assistant destinataire</label><select id="as-handoff-agent"></select><label for="as-handoff-thread">Discussion destinataire</label><select id="as-handoff-thread"></select><label for="as-handoff-source">Réponse source (sélection facultative)</label><textarea id="as-handoff-source" rows="5" readonly aria-label="Réponse source à sélectionner"></textarea><div class="as-inline-actions"><button type="button" id="as-handoff-select">Utiliser le passage sélectionné</button><button type="button" id="as-handoff-full">Utiliser toute la réponse</button></div><p id="as-handoff-info" role="status"></p><label for="as-handoff-text">Brouillon exact à transmettre</label><textarea id="as-handoff-text" rows="7" readonly aria-label="Brouillon proposé"></textarea><label class="as-consent"><input type="checkbox" id="as-handoff-approve"> J’ai vérifié le résultat et le destinataire.</label><div class="as-inline-actions"><button type="button" class="as-primary" id="as-handoff-confirm" disabled>Ouvrir le brouillon chez l’autre assistant</button><button type="button" id="as-handoff-cancel">Annuler</button></div></section>';
}
function agentPanel(){
  const current=db.agents.find(a=>a.id===selectedAgent)||db.agents[0];
  if(current&&current.id!==selectedAgent){selectedAgent=current.id;selectedThread=null}
  const thread=current?.threads.find(x=>x.id===selectedThread)||current?.threads[0];
  if(thread&&thread.id!==selectedThread)selectedThread=thread.id;
  return threadSearchPanel()+'<div class="as-agent-layout"><aside class="as-card as-agent-side"><div class="as-card-head"><span class="as-overline">MON ÉQUIPE IA</span><h2>Assistants <span class="as-count">'+db.agents.length+'</span></h2></div><div class="as-agent-list">'+(db.agents.length?db.agents.map(a=>'<button class="as-agent-item" data-as-open-agent="'+esc(a.id)+'" aria-current="'+(current?.id===a.id?'page':'false')+'"><span class="as-avatar">'+esc(a.name.slice(0,1).toUpperCase())+'</span><span><strong>'+esc(a.name)+'</strong><small>'+esc(projects.find(x=>x.id===a.projectId)?.name||'Général')+'</small></span></button>').join(''):'<p class="as-small">Crée ton premier assistant ci-dessous.</p>')+'</div><details class="as-new-agent" '+(!db.agents.length?'open':'')+'><summary>+ Nouvel assistant</summary><form id="as-agent-form"><label for="as-agent-name">Nom</label><input id="as-agent-name" maxlength="90" required placeholder="Ex. Assistant marketing"><label for="as-agent-project">Projet</label><select id="as-agent-project">'+projects.map(p=>option(p.id,p.name,false)).join('')+'</select><label for="as-agent-instructions">Rôle et instructions</label><textarea id="as-agent-instructions" rows="4" maxlength="1300" required placeholder="Tu es un assistant spécialisé en…"></textarea><fieldset><legend>Conversations sources (facultatives)</legend>'+(db.imports.length?db.imports.map(c=>'<label class="as-check"><input type="checkbox" name="agent-source" value="'+esc(c.id)+'" '+(selectedImport===c.id?'checked':'')+'>'+esc(c.provider+' · '+c.title)+'</label>').join(''):'<small>Tu peux créer un assistant sans importer de fichier.</small>')+'</fieldset><fieldset><legend>Mémoires autorisées</legend>'+ (db.memories.length?db.memories.map(m=>'<label class="as-check"><input type="checkbox" name="agent-memory" value="'+esc(m.id)+'" data-memory-project="'+esc(m.projectId)+'">'+esc(m.title)+'</label>').join(''):'<small>Crée des mémoires depuis l’onglet précédent.</small>')+'</fieldset><button type="submit" class="as-primary">Créer l’assistant</button></form></details></aside>'+
 '<section class="as-card as-agent-detail">'+(current?'<div class="as-agent-toolbar"><div><span class="as-overline">ASSISTANT PERSONNALISÉ</span><h2>'+esc(current.name)+'</h2><p>Instructions : '+esc(current.instructions)+'</p><small>'+current.memoryIds.filter(id=>db.memories.some(m=>m.id===id)).length+' mémoire(s) autorisée(s) · '+current.conversationIds.length+' conversation(s) source</small></div><div class="as-inline-actions"><button type="button" data-as-action="toggle-agent-edit">Modifier l’agent</button><button class="as-danger" data-as-action="delete-agent">Supprimer l’agent</button></div></div><details id="as-agent-edit" class="as-config"><summary>Paramètres de l’agent et sources autorisées</summary><form id="as-agent-edit-form"><label for="as-edit-agent-name">Nom</label><input id="as-edit-agent-name" maxlength="90" required value="'+esc(current.name)+'"><label for="as-edit-agent-instructions">Instructions</label><textarea id="as-edit-agent-instructions" rows="4" maxlength="1300" required>'+esc(current.instructions)+'</textarea><p class="as-small">Projet conservé : '+esc(projects.find(p=>p.id===current.projectId)?.name||current.projectId)+'. Crée un nouvel agent pour changer de projet.</p><fieldset><legend>Conversations choisies</legend>'+(db.imports.length?db.imports.map(c=>'<label class="as-check"><input type="checkbox" name="edit-agent-source" value="'+esc(c.id)+'" '+(current.conversationIds.includes(c.id)?'checked':'')+'>'+esc(c.provider+' · '+c.title)+'</label>').join(''):'<small>Aucune conversation importée.</small>')+'</fieldset><fieldset><legend>Mémoires autorisées</legend>'+(db.memories.some(m=>m.projectId==='general'||m.projectId===current.projectId)?db.memories.filter(m=>m.projectId==='general'||m.projectId===current.projectId).map(m=>'<label class="as-check"><input type="checkbox" name="edit-agent-memory" value="'+esc(m.id)+'" '+(current.memoryIds.includes(m.id)?'checked':'')+'>'+esc(m.title)+' (v'+(Math.max(1,Number(m.version)||1))+')</label>').join(''):'<small>Aucune mémoire autorisée pour ce projet.</small>')+'</fieldset><button type="submit" class="as-primary">Enregistrer les paramètres</button></form></details><div class="as-chatbar"><label for="as-thread">Discussion <select id="as-thread">'+current.threads.map(t=>option(t.id,t.name,t.id===thread?.id)).join('')+'</select></label><button data-as-action="new-thread">+ Discussion</button><details class="as-thread-manage"><summary>Gérer le fil</summary><div class="as-thread-manage-inner"><form id="as-thread-rename-form"><label for="as-thread-name">Nom de la discussion</label><input id="as-thread-name" maxlength="80" required value="'+esc(thread?.name||'')+'"><button type="submit">Renommer</button></form><button type="button" class="as-danger" data-as-action="clear-thread" '+(!thread?.messages.length?'disabled':'')+'>Effacer les messages</button><button type="button" class="as-danger" data-as-action="delete-thread" '+(current.threads.length<=1?'disabled':'')+'>Supprimer cette discussion</button><p>La suppression est définitive. Les autres discussions restent conservées.</p></div></details><button data-as-action="copy-prompt">Préparer le partage du contexte</button></div><section id="as-share-context" class="as-context-preview" hidden><h3>Vérifier le contexte avant copie</h3><p>Ce texte contient les extraits choisis de tes données locales. Rien n’est envoyé automatiquement.</p><textarea id="as-share-text" rows="7" readonly></textarea><label class="as-consent"><input id="as-share-approve" type="checkbox"> J’ai relu ce texte et j’autorise sa copie.</label><div class="as-inline-actions"><button type="button" id="as-share-copy" disabled>Copier le contexte approuvé</button><button type="button" id="as-share-cancel">Annuler</button></div></section><details id="as-next-context" class="as-context-preview"><summary>Choisir les sources de la prochaine question</summary>'+contextControls(current,thread)+'<div class="as-context-preview-inner"></div></details>'+lastContextPanel(current,thread)+handoffPanel()+'<div class="as-chat" aria-label="Conversation avec un assistant personnalisé">'+(thread?.messages.length?thread.messages.map((m,i)=>'<div class="as-bubble '+(m.role==='user'?'as-user':'as-assistant')+(i===highlightedMessageIndex?' as-found-message':'')+'" data-as-message-index="'+i+'"><span>'+(m.role==='user'?'Vous':esc(current.name))+'</span><p>'+esc(m.content)+'</p>'+(m.role==='assistant'?messageContextPanel(current,m)+(!generating&&projects.some(p=>p.id===current.projectId)&&core.handoffCandidates(db,current.id).length?'<button type="button" class="as-handoff-button" data-as-handoff-message="'+i+'">Transmettre cette réponse</button>':''):'')+'</div>').join(''):'<div class="as-empty"><span>✧</span><strong>Votre conversation commence ici.</strong><p>Charge le modèle local pour obtenir des réponses réellement générées avec les mémoires sélectionnées.</p></div>')+'</div><div class="as-modelbar"><div><strong>SmolLM2 · modèle IA local expérimental</strong><small>Aucun abonnement IA n’est utilisé. Téléchargement d’environ 180 Mo sur action volontaire. Résultats limités.</small></div><div class="as-model-actions"><button data-as-action="load-model" '+(ready||loading?'disabled':'')+'>'+ (ready?'Modèle chargé':loading?'Chargement…':'Charger le modèle IA')+'</button><button data-as-action="stop-model" '+(!loading&&!ready?'disabled':'')+'>Arrêter</button></div></div><form id="as-chat-form"><label for="as-chat-message">Écrire à '+esc(current.name)+'</label><textarea id="as-chat-message" rows="3" maxlength="1400" placeholder="Prépare ton message, même sans charger le modèle…" required>'+esc(readDraft(current.id,thread.id))+'</textarea><p class="as-draft-note" data-as-draft-status role="status" aria-live="polite">'+(draftPersistent?'Brouillon conservé dans cet onglet après actualisation. Non inclus dans les sauvegardes.':'Stockage de session indisponible : copie ton texte avant de quitter cet écran.')+'</p><button class="as-primary" type="submit" '+(!ready||generating?'disabled':'')+'>'+ (generating?'Réponse en cours…':'Envoyer au modèle local')+'</button>'+(ready?'':'<p class="as-draft-tip">Tu peux écrire maintenant. Pour envoyer, charge volontairement le modèle IA local.</p>')+'</form><p class="as-small">Les conversations et instructions restent dans le navigateur. Aucune synchronisation avec les mémoires natives ChatGPT, Claude ou Gemini.</p>':'<div class="as-empty as-wide-empty"><span>✧</span><strong>Personnalise ton premier assistant</strong><p>Choisis une conversation source, ajoute des mémoires, puis crée un assistant pour ton projet.</p></div>')+'</section></div>';
 }

 function studioBackupPanel(){
  const v=restoreDraft?.counts;
  const table=v?'<div class="as-backup-compare"><table><thead><tr><th>Contenu</th><th>Sur cet appareil</th><th>Dans le fichier</th></tr></thead><tbody>'+
   [['Conversations','imports'],['Mémoires','memories'],['Agents','agents'],['Discussions','threads']].map(([label,key])=>'<tr><th scope="row">'+label+'</th><td>'+v.before[key]+'</td><td>'+v.after[key]+'</td></tr>').join('')+'</tbody></table></div>':'';
  return '<details class="as-studio-backup" '+(restoreDraft?'open':'')+'><summary>Sauvegarder ou récupérer mes agents et mémoires</summary><div class="as-backup-inner">'+
   '<p>La sauvegarde générale CONTROL inclut également le Studio IA lorsqu’il contient des données et peut être <strong>chiffrée par mot de passe</strong>. L’export séparé proposé ici reste <strong>non chiffré</strong>. Aucun compte IA externe ne sera connecté par une restauration.</p>'+
   '<button data-as-action="export" '+(!db?'disabled':'')+'>Télécharger mes données IA Studio</button>'+
   (!db?'<button data-as-action="download-raw-studio">Sauver les données locales brutes illisibles</button>':'')+
   '<form id="as-restore-form"><label for="as-restore-file">Restaurer une sauvegarde du Studio (JSON)</label><input id="as-restore-file" type="file" accept=".json,application/json" required><button type="submit">Examiner avant de restaurer</button></form>'+
   (restoreDraft?'<div class="as-restore-review" role="region" aria-label="Comparaison avant restauration"><strong>Aperçu vérifié, aucune donnée encore modifiée.</strong>'+table+
    '<p role="alert">Attention : la restauration <strong>remplace toutes les données actuelles du Studio IA</strong> sans fusion. Garde une copie avant de confirmer.</p>'+
    '<div class="as-inline-actions"><button type="button" data-as-action="confirm-studio-restore" class="as-primary">Confirmer le remplacement</button><button type="button" data-as-action="cancel-studio-restore">Annuler</button></div></div>':'')+
   '</div></details>';
 }
 function render(){if(disposed)return;root.innerHTML='<div class="as-shell">'+header()+(!db?'<div class="as-card"><h2>Impossible d’ouvrir cet espace</h2><p>'+esc(blocked)+'</p><p>Ne supprime pas tes données locales : elles pourraient être récupérées par une sauvegarde.</p></div>':stats()+journey()+(tab==='accounts'?accountsPanel():tab==='imports'?importPanel():tab==='memories'?memoryPanel():agentPanel()))+studioBackupPanel()+'<div class="as-bottom"><p data-as-status role="status" aria-live="polite">Aucun compte externe connecté. Les données créées restent locales.</p></div></div>';wire()}
 function refresh(){render()}
 function saveImport(){if(!preview)return notify('Analyse une archive avant de confirmer son import.',true);if(!preview.consent)return notify('Autorise d’abord le stockage local.',true);const selected=preview.rows.filter(row=>preview.selectedIds.includes(row.id));if(!selected.length)return notify('Sélectionne au moins une conversation.',true);const result=core.importRows(db,selected);if(commit(copy=>{copy.imports=result.state.imports})){preview=null;refresh();notify(result.added+' conversation(s) importée(s), '+result.duplicates+' doublon(s) ignoré(s).')}}
 function showTab(name){++importGeneration;++studioRestoreGeneration;tab=name;refresh()}
 function wireThreadHits(){
 root.querySelectorAll('[data-as-search-page]').forEach(b=>b.onclick=()=>{if(b.disabled)return;const direction=b.dataset.asSearchPage; if(direction!=='next'&&direction!=='prev')return;threadPage=Math.max(0,threadPage+(direction==='next'?1:-1));updateThreadSearch();const list=$('.as-thread-results');if(list)list.scrollTop=0;const same=$('[data-as-search-page="'+direction+'"]');const other=$('[data-as-search-page="'+(direction==='next'?'prev':'next')+'"]');(same&&!same.disabled?same:other&&!other.disabled?other:$('#as-thread-search-input'))?.focus()});
 root.querySelectorAll('[data-as-jump-thread]').forEach(b=>b.onclick=()=>{
   const agent=db.agents.find(a=>a.id===b.dataset.asJumpAgent);
   const thread=agent?.threads.find(t=>t.id===b.dataset.asJumpThread);
   if(!thread||(threadProject&&agent.projectId!==threadProject))return notify('Discussion introuvable. Actualise les données.',true);
   if(generating)stop();
   selectedAgent=agent.id;selectedThread=thread.id;
   const index=Number(b.dataset.asJumpMessage);
   highlightedMessageIndex=Number.isInteger(index)&&index>=0&&index<thread.messages.length?index:-1;
   refresh();
   const target=highlightedMessageIndex>=0?$('[data-as-message-index="'+highlightedMessageIndex+'"]'):$('.as-chat');
   target?.scrollIntoView({block:'nearest',behavior:'instant'});
   notify('Discussion retrouvée dans '+agent.name+'.');
  });
  }
function updateThreadSearch(){
 const results=$('#as-thread-results');if(!results)return;
 results.innerHTML=threadSearchResults();
 const clear=$('[data-as-action="clear-thread-search"]');if(clear)clear.disabled=!threadQuery;
 wireThreadHits();
}
function wire(){
 const nextContext=$('#as-next-context');
 if(nextContext)nextContext.ontoggle=()=>{if(!disposed&&$('#as-next-context')===nextContext)updateNextContextPreview()};
 const threadSearch=$('#as-thread-search-input');
 if(threadSearch)threadSearch.oninput=e=>{threadQuery=e.target.value.slice(0,100);threadPage=0;updateThreadSearch()};
 const scope=$('#as-thread-project');
 if(scope)scope.onchange=e=>{threadProject=e.target.value;threadPage=0;updateThreadSearch()};
 wireThreadHits();
 root.querySelectorAll('[data-as-tab]').forEach(b=>b.onclick=()=>showTab(b.dataset.asTab));
root.querySelectorAll('[data-as-import-choice]').forEach(el=>el.onchange=()=>{if(!preview)return;const id=el.dataset.asImportChoice;preview.selectedIds=el.checked?[...new Set([...preview.selectedIds,id])]:preview.selectedIds.filter(x=>x!==id);notify(preview.selectedIds.length+' conversation(s) sélectionnée(s) sur '+preview.rows.length+'.')});
   const consentEl=$('#as-import-consent');if(consentEl)consentEl.onchange=()=>{if(preview)preview.consent=consentEl.checked};
   
  const importForm=$('#as-import-form');if(importForm){
   importForm.addEventListener('change',e=>{if(!['as-file','as-provider'].includes(e.target?.id))return;++importGeneration;preview=null;const button=$('[data-as-action="confirm-import"]');if(button)button.disabled=true;notify('Archive ou fournisseur modifié : relance l’analyse.');});
   importForm.onsubmit=async e=>{
   e.preventDefault();const generation=++importGeneration;preview=null;
   const oldConfirm=$('[data-as-action="confirm-import"]');if(oldConfirm)oldConfirm.disabled=true;
   const input=$('#as-file'),file=input.files?.[0],provider=$('#as-provider').value;
   if(!file)return notify('Choisis un fichier.',true);
   if(!/\.(json|txt)$/i.test(file.name)||file.size>9000000)return notify('Format ou taille non pris en charge (JSON/TXT, 9 Mo maximum).',true);
   try{notify('Analyse de l’archive en cours. Aucune donnée enregistrée.');const contents=await file.text();if(disposed||generation!==importGeneration)return;const rows=core.parse(provider,contents,file.name);if(disposed||generation!==importGeneration)return;preview={rows,provider,selectedIds:[],consent:false};refresh();notify('Aucune donnée enregistrée : vérifie l’aperçu puis confirme.')}
   catch(err){if(disposed||generation!==importGeneration)return;preview=null;refresh();notify(String(err.message||err),true)}
  };}
  const restoreForm=$('#as-restore-form');if(restoreForm){
   restoreForm.addEventListener('change',e=>{if(e.target?.id!=='as-restore-file')return;++studioRestoreGeneration;restoreDraft=null;const button=$('[data-as-action="confirm-studio-restore"]');if(button)button.disabled=true;notify('Fichier de restauration modifié : relance la vérification.');});
   restoreForm.onsubmit=async e=>{
   e.preventDefault();const generation=++studioRestoreGeneration;restoreDraft=null;const oldConfirm=$('[data-as-action="confirm-studio-restore"]');if(oldConfirm)oldConfirm.disabled=true;const file=$('#as-restore-file')?.files?.[0];
   if(!file||!/\.json$/i.test(file.name)||file.size>5000000||file.size===0)return notify('Choisis une sauvegarde JSON du Studio (5 Mo maximum).',true);
   let before;
   try{
    before=storage.getItem(core.KEY);
    const contents=await file.text();
    if(disposed||generation!==studioRestoreGeneration)return;
    const state=core.parseBackup(contents);
    if(disposed||generation!==studioRestoreGeneration)return;
    if(storage.getItem(core.KEY)!==before)throw Error('Les données ont changé dans un autre onglet : nouvelle vérification requise.');
    restoreDraft={state,currentRaw:before,counts:core.backupComparison(db,state)};
    refresh();notify('Aperçu prêt : aucune donnée remplacée.');
   }catch(error){if(disposed||generation!==studioRestoreGeneration)return;restoreDraft=null;refresh();notify(String(error.message||error),true)}
  };}
  const search=$('#as-search');if(search)search.oninput=e=>{query=e.target.value;const at=e.target.selectionStart;refresh();const next=$('#as-search');next?.focus();next?.setSelectionRange(at,at)};
  const archiveFilter=$('#as-archive-provider');if(archiveFilter)archiveFilter.onchange=()=>{archiveProvider=archiveFilter.value;refresh()};
  function revealArchive(id,index=null){
   const c=db.imports.find(x=>x.id===id);if(!c)return notify('Archive introuvable.',true);
   const view=core.archiveWindow(db,id,index===null?Math.ceil(c.messages.length/80)-1:0,index);
   if(!view)return notify('Message source introuvable.',true);
   selectedImport=id;archivePage=view.page;archiveFocus=index;showTab('imports');
   const target=index===null?$('#as-reader'):$('[data-as-archive-message="'+index+'"]');
   target?.focus?.();target?.scrollIntoView({block:'nearest'});
  }
  root.querySelectorAll('[data-as-view]').forEach(b=>b.onclick=()=>revealArchive(b.dataset.asView,b.hasAttribute('data-as-view-index')?Number(b.dataset.asViewIndex):null));
  root.querySelectorAll('[data-as-archive-page]').forEach(b=>b.onclick=()=>{const view=core.archiveWindow(db,selectedImport,Number(b.dataset.asArchivePage));if(!view)return;archivePage=view.page;archiveFocus=null;refresh();$('#as-reader')?.scrollIntoView({block:'nearest'})});
  root.querySelectorAll('[data-as-receipt-archive]').forEach(b=>b.onclick=()=>{const a=db.agents.find(x=>x.id===selectedAgent);if(!a?.conversationIds.includes(b.dataset.asReceiptArchive))return notify('Archive non autorisée.',true);try{if(storage.getItem(core.KEY)!==raw)return notify('Données modifiées ailleurs. Recharge avant d’ouvrir une source.',true)}catch{return notify('Stockage indisponible.',true)}revealArchive(b.dataset.asReceiptArchive,Number(b.dataset.asReceiptIndex))});
  root.querySelectorAll('[data-as-extract-memory]').forEach(b=>b.onclick=()=>{
    const conversation=db.imports.find(c=>c.id===b.dataset.asExtractMemory);
    const index=Number(b.dataset.asExtractIndex),message=conversation?.messages?.[index];
    if(!conversation||!Number.isInteger(index)||index<0||!message)return notify('Message source introuvable.',true);
    memoryDraft={conversationId:conversation.id,conversationTitle:conversation.title,provider:conversation.provider,sourceMessageIndex:index,sourceRole:message.role,
     title:('Extrait : '+conversation.title).slice(0,100),content:message.content.slice(0,1600),truncated:message.content.length>1600};
    selectedImport=conversation.id;editingMemoryId=null;showTab('memories');$('#as-memory-title')?.focus();
   });
   root.querySelectorAll('[data-as-create-memory]').forEach(b=>b.onclick=()=>{memoryDraft=null;editingMemoryId=null;selectedImport=b.dataset.asCreateMemory;showTab('memories')});
  root.querySelectorAll('[data-as-source-agent]').forEach(b=>b.onclick=()=>{selectedImport=b.dataset.asSourceAgent;showTab('agents')});
  root.querySelectorAll('[data-as-delete-import]').forEach(b=>b.onclick=()=>{
   const id=b.dataset.asDeleteImport;if(!confirm('Supprimer cette conversation et toutes les mémoires liées ? Les agents perdront ces sources.'))return;
   if(commit(s=>{const removed=s.memories.filter(m=>m.conversationId===id).map(m=>m.id);s.imports=s.imports.filter(x=>x.id!==id);s.memories=s.memories.filter(x=>!removed.includes(x.id));s.agents.forEach(a=>{a.conversationIds=a.conversationIds.filter(x=>x!==id);a.memoryIds=a.memoryIds.filter(x=>!removed.includes(x))})})){if(generating)stop();selectedImport=null;refresh()}
  });
  const mForm=$('#as-memory-form');
  if(mForm){
   const documentField=$('#as-memory-document'),consent=$('#as-document-consent'),wrap=$('#as-document-consent-wrap');
   const syncDocument=()=>{const used=!!documentField.value.trim();wrap.hidden=!used;consent.required=used;consent.checked=false};
   documentField.addEventListener('input',syncDocument);
   for(const field of [$('#as-memory-content'),$('#as-memory-title'),$('#as-memory-project'),$('#as-memory-source')])field.addEventListener('input',()=>{consent.checked=false});
   syncDocument();
  }
  if(mForm)mForm.onsubmit=e=>{e.preventDefault();try{
   const title=$('#as-memory-title').value,content=$('#as-memory-content').value;
    if(memoryDraft&&!editingMemoryId&&!$('#as-memory-approve')?.checked)return notify('Relis et approuve explicitement l’extrait avant de le mémoriser.',true);
   if(editingMemoryId){
    const updated=core.editMemory(db,editingMemoryId,{title,content,documentApproved:$('#as-document-consent').checked});
    if(commit(s=>{const i=s.memories.findIndex(m=>m.id===editingMemoryId);if(i<0)throw Error('Mémoire introuvable.');s.memories[i]=updated})){
     if(generating)stop();editingMemoryId=null;refresh();notify('Mémoire corrigée. Contexte révisé pour les prochains échanges.');
    }
   }else{
    const data={title,content,conversationId:$('#as-memory-source').value,projectId:$('#as-memory-project').value,documentSource:$('#as-memory-document').value.trim(),documentApproved:$('#as-document-consent').checked};
     if(memoryDraft){
      if(data.conversationId!==memoryDraft.conversationId)return notify('La conversation source a changé. Recommence depuis le message à mémoriser.',true);
      data.sourceMessageIndex=memoryDraft.sourceMessageIndex;
      data.sourceRole=memoryDraft.sourceRole;
     }
    const item=core.memory(db,data);
    if(commit(s=>s.memories.push(item))){selectedImport=null;memoryDraft=null;refresh();notify('Mémoire approuvée avec sa provenance.')}
   }
  }catch(error){notify(error.message,true)}
 };
 root.querySelectorAll('[data-as-edit-memory]').forEach(b=>b.onclick=()=>{memoryDraft=null;editingMemoryId=b.dataset.asEditMemory;refresh();$('#as-memory-title')?.focus()});
  root.querySelectorAll('[data-as-delete-memory]').forEach(b=>b.onclick=()=>{const id=b.dataset.asDeleteMemory;if(!confirm('Révoquer cette mémoire pour tous les assistants ?'))return;if(commit(s=>{s.memories=s.memories.filter(m=>m.id!==id);s.agents.forEach(a=>a.memoryIds=a.memoryIds.filter(x=>x!==id))})){if(generating)stop();refresh()}});
  const aForm=$('#as-agent-form');if(aForm){const project=$('#as-agent-project');const sync=()=>root.querySelectorAll('[data-memory-project]').forEach(x=>{const can=x.dataset.memoryProject==='general'||x.dataset.memoryProject===project.value;x.disabled=!can;if(!can)x.checked=false});project.onchange=sync;sync();aForm.onsubmit=e=>{e.preventDefault();const data={name:$('#as-agent-name').value,instructions:$('#as-agent-instructions').value,projectId:project.value,conversationIds:[...root.querySelectorAll('[name="agent-source"]:checked')].map(x=>x.value),memoryIds:[...root.querySelectorAll('[name="agent-memory"]:checked')].map(x=>x.value)};try{const item=core.agent(db,data);if(commit(s=>s.agents.push(item))){selectedAgent=item.id;selectedThread=item.threads[0].id;selectedImport=null;refresh();notify('Assistant créé. Charge le modèle pour commencer à discuter.')}}catch(e){notify(e.message,true)}}}
  root.querySelectorAll('[data-as-open-agent]').forEach(b=>b.onclick=()=>{if(generating)stop();selectedAgent=b.dataset.asOpenAgent;selectedThread=null;highlightedMessageIndex=-1;refresh()});
  const agentEdit=$('#as-agent-edit-form');if(agentEdit)agentEdit.onsubmit=e=>{e.preventDefault();
   const previous=db.agents.find(a=>a.id===selectedAgent);if(!previous)return notify('Assistant introuvable.',true);
   try{
    const next=core.editAgent(db,previous.id,{name:$('#as-edit-agent-name').value,instructions:$('#as-edit-agent-instructions').value,
     conversationIds:[...root.querySelectorAll('[name="edit-agent-source"]:checked')].map(x=>x.value),
     memoryIds:[...root.querySelectorAll('[name="edit-agent-memory"]:checked')].map(x=>x.value)});
    if(commit(s=>{const i=s.agents.findIndex(a=>a.id===previous.id);if(i<0)throw Error('Assistant introuvable.');s.agents[i]=next})){
     if(generating)stop();refresh();notify('Assistant mis à jour. Les anciennes discussions sont conservées.');
    }
   }catch(error){notify(error.message,true)}
  };
  const threads=$('#as-thread');if(threads)threads.onchange=e=>{if(generating)stop();selectedThread=e.target.value;highlightedMessageIndex=-1;refresh()};
  const rename=$('#as-thread-rename-form');if(rename)rename.onsubmit=e=>{
   e.preventDefault();const agent=db.agents.find(x=>x.id===selectedAgent);
   try{
    const updated=core.renameThread(db,agent?.id,selectedThread,$('#as-thread-name').value);
    if(commit(s=>{const i=s.agents.findIndex(x=>x.id===agent.id);if(i<0)throw Error('Assistant introuvable.');s.agents[i]=updated})){
     refresh();notify('Discussion renommée. Les messages sont conservés.');
    }
   }catch(error){notify(String(error.message||error),true)}
  };
  const draftField=$('#as-chat-message');
  if(draftField)draftField.oninput=()=>{
   const current=db.agents.find(a=>a.id===selectedAgent);
   const thread=current?.threads.find(t=>t.id===selectedThread);
   if(!current||!thread)return;
   saveDraft(current.id,thread.id,draftField.value);
   clearShare();
   updateNextContextPreview();
   const status=$('[data-as-draft-status]');
   if(status)status.textContent=draftPersistent?'Brouillon conservé dans cet onglet, même après actualisation. Non inclus dans les sauvegardes.':'Stockage indisponible : copie ton texte avant de changer de page.';
  };
  root.querySelectorAll('[data-as-context-choice]').forEach(input=>input.onchange=()=>{
   const a=db.agents.find(x=>x.id===selectedAgent),t=a?.threads.find(x=>x.id===selectedThread);if(!a||!t)return;
   const next=policyFor(a,t);next[input.dataset.asContextChoice]=input.checked;contextChoices.set(choiceKey(a,t),next);
   clearShare();updateNextContextPreview();
  });
  root.querySelectorAll('[data-as-handoff-message]').forEach(button=>button.onclick=()=>{
   if(generating)return notify('Attends la fin de la génération ou arrête-la avant de préparer un relais.',true);
   const source=db.agents.find(a=>a.id===selectedAgent),thread=source?.threads.find(t=>t.id===selectedThread);
   if(!source||!thread||!projects.some(p=>p.id===source.projectId))return notify('Projet source introuvable.',true);
   const candidates=core.handoffCandidates(db,source.id),index=Number(button.dataset.asHandoffMessage);
   const panel=$('#as-handoff-panel'),agentSelect=$('#as-handoff-agent'),threadSelect=$('#as-handoff-thread'),text=$('#as-handoff-text'),consent=$('#as-handoff-approve'),confirmButton=$('#as-handoff-confirm'),info=$('#as-handoff-info');
   if(!panel||!candidates.length)return notify('Crée un autre assistant dans ce projet avant de transmettre une réponse.',true);
   try{if(storage.getItem(core.KEY)!==raw)return notify('Données modifiées ailleurs. Recharge avant le relais.',true)}catch{return notify('Stockage indisponible.',true)}
   const original=raw,sourceText=$('#as-handoff-source');let prepared=null,range=null;
   sourceText.value=String(thread.messages[index]?.content||'').replace(/\r\n?/g,'\n');
   const close=()=>{prepared=null;panel.hidden=true;consent.checked=false;confirmButton.disabled=true;text.value='';sourceText.value='';info.textContent=''};
   const targetDraft=(a,t)=>{const key=draftKey(a,t);return readDraft(a,t)||draftStorage?.getItem(key)||''};
   const prepare=()=>{
    prepared=null;consent.checked=false;confirmButton.disabled=true;text.value='';
    try{
     if(storage.getItem(core.KEY)!==original||raw!==original)throw Error('Les données ont changé. Recommence après actualisation.');
     const next=core.prepareAgentHandoff(db,{sourceId:source.id,sourceThreadId:thread.id,messageIndex:index,targetId:agentSelect.value,targetThreadId:threadSelect.value,range});
     text.value=next.text;
     if(targetDraft(next.targetId,next.targetThreadId))throw Error('Cette discussion contient déjà un brouillon. Choisis une autre discussion pour ne pas l’écraser.');
     prepared=next;info.textContent=(next.partial?'Seul le passage sélectionné sera transmis. ':'Toute la réponse est sélectionnée. ')+(next.truncated?'La réponse dépasse la limite : un extrait raccourci est proposé. ':'')+'Aucun message ne sera envoyé. Le destinataire recevra uniquement un brouillon.';
    }catch(error){info.textContent=String(error.message||error)}
   };
   const updateThreads=()=>{const target=candidates.find(a=>a.id===agentSelect.value);threadSelect.innerHTML=(target?.threads||[]).map(t=>option(t.id,t.name,false)).join('');prepare()};
   agentSelect.innerHTML=candidates.map(a=>option(a.id,a.name,false)).join('');
   panel.hidden=false;agentSelect.onchange=updateThreads;threadSelect.onchange=prepare;
   consent.onchange=()=>confirmButton.disabled=!consent.checked||!prepared;
   $('#as-handoff-cancel').onclick=close;
   $('#as-handoff-select').onclick=()=>{range={start:sourceText.selectionStart,end:sourceText.selectionEnd};prepare()};
   $('#as-handoff-full').onclick=()=>{range=null;prepare()};
   confirmButton.onclick=()=>{
    if(!prepared||!consent.checked)return;
    try{
     if(generating||disposed||raw!==original||storage.getItem(core.KEY)!==original||selectedAgent!==source.id||selectedThread!==thread.id)throw Error('Le périmètre ou les données ont changé. Prépare un nouveau relais.');
     const next=core.prepareAgentHandoff(db,{sourceId:source.id,sourceThreadId:thread.id,messageIndex:index,targetId:agentSelect.value,targetThreadId:threadSelect.value,range});
     if(next.range.start!==prepared.range.start||next.range.end!==prepared.range.end||next.text!==prepared.text||text.value!==prepared.text||next.targetId!==prepared.targetId||next.targetThreadId!==prepared.targetThreadId)throw Error('Le brouillon ou le destinataire a changé.');
     if(targetDraft(next.targetId,next.targetThreadId))throw Error('Un brouillon existe déjà. Aucun texte remplacé.');
     saveDraft(next.targetId,next.targetThreadId,next.text);close();
     selectedAgent=next.targetId;selectedThread=next.targetThreadId;highlightedMessageIndex=-1;refresh();
     $('#as-chat-message')?.focus();notify(draftPersistent?'Relais préparé dans le brouillon du destinataire. Aucun message envoyé.':'Relais préparé en mémoire de cet onglet seulement. Copie le texte avant de quitter ; aucun message envoyé.');
    }catch(error){prepared=null;consent.checked=false;confirmButton.disabled=true;info.textContent=String(error.message||error)}
   };
   updateThreads();agentSelect.focus();panel.scrollIntoView({block:'nearest'});
  });
  const chat=$('#as-chat-form');if(chat)chat.onsubmit=e=>{e.preventDefault();send()};
  root.querySelectorAll('[data-as-action]').forEach(b=>b.onclick=()=>action(b.dataset.asAction));
 }
 function action(name){
  if(name==='go-agents')return showTab('agents');
  if(name==='show-archives')return showTab('imports');
  if(name==='clear-thread-search'){threadQuery='';threadPage=0;highlightedMessageIndex=-1;root.querySelectorAll('.as-found-message').forEach(el=>el.classList.remove('as-found-message'));const field=$('#as-thread-search-input');if(field){field.value='';field.focus()}updateThreadSearch();return}
  if(name==='cancel-studio-restore'){++studioRestoreGeneration;restoreDraft=null;return refresh()}
  if(name==='confirm-studio-restore'){
   const draft=restoreDraft;if(!draft)return notify('Examine le fichier avant de le restaurer.',true);
   if(!confirm('Remplacer TOUS les agents, mémoires, discussions et archives locales du Studio IA ? Les données actuelles seront perdues.'))return;
   try{
    const next=core.write(storage,draft.state,draft.currentRaw);
    stop();raw=next;db=draft.state;threadSearchSession.clear();contextChoices.clear();blocked=null;restoreDraft=null;clearStudioDrafts();
    selectedAgent=null;selectedThread=null;highlightedMessageIndex=-1;threadQuery='';threadProject='';threadPage=0;selectedImport=null;editingMemoryId=null;preview=null;query='';archiveProvider='';archivePage=0;archiveFocus=null;
    refresh();notify('Sauvegarde du Studio IA restaurée. Les conversations et mémoires restent locales.');
   }catch(error){restoreDraft=null;refresh();notify('Restauration refusée : '+String(error.message||error),true)}
   return;
  }
  if(name==='download-raw-studio'){
   try{
    const text=storage.getItem(core.KEY);if(!text)throw Error('Données indisponibles.');
    const blob=new Blob([text],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='CONTROL-studio-donnees-brutes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
    notify('Copie brute téléchargée : conserve-la hors ligne, elle peut contenir des données privées.');
   }catch(error){notify('Copie brute impossible.',true)}
   return;
  }
  if(name==='cancel-memory-edit'){editingMemoryId=null;memoryDraft=null;return refresh()}
  if(name==='toggle-agent-edit'){const panel=$('#as-agent-edit');if(panel){panel.open=!panel.open;if(panel.open)$('#as-edit-agent-name')?.focus()}return}
  if(name==='confirm-import')return saveImport();
  if(name==='cancel-import'){++importGeneration;preview=null;return refresh()}
  if(name==='close-reader'){selectedImport=null;archivePage=0;archiveFocus=null;return refresh()}
  if(name==='load-model')return start();
  if(name==='stop-model'){stop();return refresh()}
  if(name==='export'){
   if(!db||!confirm('Exporter tes conversations, mémoires et agents dans un fichier JSON non chiffré ? Protège ce fichier.'))return;
   try{if(storage.getItem(core.KEY)!==raw)return notify('Les données ont changé dans un autre onglet : recharge avant la sauvegarde.',true)}catch{return notify('Stockage inaccessible : sauvegarde annulée.',true)}
   const blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='control-ai-studio-export.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);return;
  }
  const a=db.agents.find(x=>x.id===selectedAgent);if(!a)return;
  if(name==='copy-prompt'){
   const panel=$('#as-share-context'),field=$('#as-share-text'),approve=$('#as-share-approve'),button=$('#as-share-copy');
   if(!panel||!field||!approve||!button)return;
   try{if(storage.getItem(core.KEY)!==raw)return notify('Données modifiées ailleurs. Recharge avant de préparer le contexte.',true);
    const thread=selectedThread,t=a.threads.find(x=>x.id===thread);if(!t)return;const question=$('#as-chat-message')?.value||'',policy=policyFor(a,t),text=core.context(db,a,question,policy),original=raw;
    panel.hidden=false;field.value=text;approve.checked=false;button.disabled=true;
    approve.onchange=()=>button.disabled=!approve.checked;
    button.onclick=async()=>{
     if(!approve.checked)return;
     try{if(storage.getItem(core.KEY)!==original||raw!==original||selectedAgent!==a.id||selectedThread!==thread||($('#as-chat-message')?.value||'')!==question||field.value!==text||JSON.stringify(policyFor(a,t))!==JSON.stringify(policy)){panel.hidden=true;approve.checked=false;button.disabled=true;return notify('Contexte modifié : prépare et approuve un nouveau texte.',true)}
      if(!navigator.clipboard?.writeText)return notify('Presse-papier indisponible.',true);
      await navigator.clipboard.writeText(text);panel.hidden=true;field.value='';approve.checked=false;button.disabled=true;notify('Contexte approuvé copié. Aucun envoi externe.');
     }catch{notify('Copie impossible.',true)}
    };
    $('#as-share-cancel').onclick=()=>{panel.hidden=true;field.value='';approve.checked=false;button.disabled=true};
    field.focus();
   }catch{notify('Contexte indisponible.',true)}
   return;
  }
  if(name==='delete-agent'){if(generating||!confirm('Supprimer cet assistant et toutes ses discussions ?'))return;if(commit(s=>{s.agents=s.agents.filter(x=>x.id!==a.id)})){a.threads.forEach(t=>clearDraft(a.id,t.id));selectedAgent=null;selectedThread=null;refresh()}return}
  if(name==='new-thread'){if(generating)return;let n=1;while(a.threads.some(t=>t.name.toLocaleLowerCase('fr')===('Discussion '+n).toLocaleLowerCase('fr')))n++;const newThread={id:'thr-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),name:'Discussion '+n,messages:[]};if(commit(s=>{const x=s.agents.find(v=>v.id===a.id);if(x.threads.length>=30)throw Error('Limite de 30 discussions par agent.');x.threads.push(newThread)})){selectedThread=newThread.id;highlightedMessageIndex=-1;refresh()}return}
  if(name==='delete-thread'){
   if(!a.threads.some(t=>t.id===selectedThread))return notify('Discussion introuvable.',true);
   if(!confirm('Supprimer définitivement cette discussion et ses messages ? Les autres fils seront conservés.'))return;
   try{const updated=core.deleteThread(db,a.id,selectedThread);
    if(commit(s=>{const i=s.agents.findIndex(x=>x.id===a.id);if(i<0)throw Error('Assistant introuvable.');s.agents[i]=updated})){
     if(generating)stop();
     clearDraft(a.id,selectedThread);selectedThread=updated.threads[0].id;highlightedMessageIndex=-1;refresh();notify('Discussion supprimée. Les autres fils sont conservés.');
    }
   }catch(error){notify(String(error.message||error),true)}
   return;
  }
  if(name==='clear-thread'){
   if(generating||!confirm('Effacer les messages de cette discussion ?'))return;
   if(commit(s=>{const t=s.agents.find(v=>v.id===a.id)?.threads.find(t=>t.id===selectedThread);if(!t)throw Error('Discussion introuvable.');t.messages.splice(0)})){highlightedMessageIndex=-1;refresh();notify('Messages de ce fil effacés.')}
  }
 }
 function stop(){++requestId;worker?.terminate();worker=null;ready=false;loading=false;generating=false;pending=null;notify('Modèle arrêté. Aucune génération en cours.')}
 function start(){if(worker||loading||ready||disposed)return;if(typeof Worker==='undefined')return notify('Ce navigateur ne prend pas en charge les modèles locaux.',true);try{worker=new Worker(new URL('./assets/local-ai-worker.js',document.baseURI),{type:'module'});loading=true;worker.onmessage=e=>handleWorker(e.data);worker.onerror=()=>{stop();refresh();notify('Le moteur local ne peut pas démarrer sur cet appareil.',true)};worker.postMessage({action:'load'});refresh();notify('Chargement du modèle : environ 180 Mo, uniquement sur ton action.')}catch(e){stop();refresh();notify('Modèle local indisponible.',true)}}
 function handleWorker(m){if(disposed||!m||typeof m!=='object')return;
  if(m.type==='progress'){notify('Chargement des poids IA : '+Math.round(Number(m.progress)||0)+' %')}
  else if(m.type==='status'){notify(String(m.message||'Chargement…').slice(0,180))}
  else if(m.type==='ready'){loading=false;ready=true;refresh();notify('Modèle prêt : échanges générés sur cet appareil.')}
  else if(m.type==='thinking'&&m.requestId===requestId)notify('Réponse en cours de génération locale…')
  else if(m.type==='answer'&&m.requestId===requestId&&pending){
   const text=String(m.text||'').trim().slice(0,3500),target=pending;generating=false;pending=null;
   if(text&&commit(s=>{const t=s.agents.find(a=>a.id===target.agentId)?.threads.find(t=>t.id===target.threadId);if(!t)throw Error('Discussion supprimée.');t.messages.push({role:'assistant',content:text,contextReceipt:target.receipt});t.messages=t.messages.slice(-40)})){lastContext={agentId:target.agentId,threadId:target.threadId,report:target.report};refresh();notify('Réponse générée localement : vérifie sa fiabilité.')}else{refresh();notify('Aucune réponse enregistrée.',true)}
  }else if(m.type==='error'){if(m.requestId&&m.requestId!==requestId)return;generating=false;pending=null;if(loading){stop()}refresh();notify(String(m.message||'Erreur de génération.').slice(0,220),true)}
 }
 function send(){if(!ready||generating||!worker)return;const a=db.agents.find(x=>x.id===selectedAgent),t=a?.threads.find(x=>x.id===selectedThread),field=$('#as-chat-message');if(!a||!t||!field?.value.trim())return;const question=field.value.trim().slice(0,1400),policy=policyFor(a,t),history=core.contextHistory(t,policy),report=core.contextReport(db,a,question,policy),context=report.text;if(!commit(s=>{const messages=s.agents.find(x=>x.id===a.id).threads.find(x=>x.id===t.id).messages;messages.push({role:'user',content:question});if(messages.length>40)messages.splice(0,messages.length-40)}))return;
  clearDraft(a.id,t.id);
  generating=true;pending={agentId:a.id,threadId:t.id,report,receipt:core.contextReceipt(report,a,history.length)};++requestId;refresh();notify('Question enregistrée. Génération locale en cours…');try{worker.postMessage({action:'generate',requestId,question,history,context})}catch{generating=false;pending=null;refresh();notify('Impossible de contacter le modèle local.',true)}
 }
 root.__controlStudioStop=()=>{disposed=true;threadSearchSession.clear();++importGeneration;++studioRestoreGeneration;++requestId;worker?.terminate();worker=null};
 render();
}
function unmount(root){const stop=root?.__controlStudioStop;if(typeof stop==='function'){stop();delete root.__controlStudioStop}}
window.CONTROL_AI_STUDIO={mount,unmount};
})();