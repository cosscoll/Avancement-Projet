/* CONTROL Cloud. Multi-user client. Needs an INDEPENDENT Supabase project and RLS migration.
   Public publishable key only. Never embed service_role, OAuth tokens or provider API secrets. */
const CONFIG_URL='./config/cloud.json';
const CDN='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.8/+esm';
const byId=id=>document.getElementById(id);
const H=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeURL=s=>{try{const u=new URL(String(s||''));if(u.protocol!=='https:'||u.username||u.password)return'';if([...u.searchParams.keys()].some(k=>/^(token|access_token|refresh_token|password|secret|api_key|code|authorization)$/i.test(k)))return'';return u.href}catch{return''}};
const ext=(url,text)=>{const u=safeURL(url);return u?'<a class="iconlink" href="'+H(u)+'" target="_blank" rel="noopener noreferrer">'+H(text)+' ↗</a>':''};
const fmt=s=>{const t=new Date(s);return Number.isNaN(+t)?'Non renseigné':t.toLocaleString('fr-FR')};
const toISO=s=>{if(!s)return null;const t=new Date(s);return Number.isNaN(+t)?null:t.toISOString()};
const truncate=(s,n=210)=>String(s||'').length>n?String(s).slice(0,n)+'…':String(s||'');
const providers={ChatGPT:'https://chatgpt.com/',Claude:'https://claude.ai/',Gemini:'https://gemini.google.com/',Codex:'https://chatgpt.com/codex',Perplexity:'https://www.perplexity.ai/'};
const names={ai_space:'Espaces IA',conversation:'Conversations',resource:'Ressources',task:'Actions',mission:'Missions',automation:'Automatisations',report:'Bilans',decision:'Décisions',note:'Notes',event:'Échéances',expense:'Dépenses',income:'Revenus'};
const externalKinds=new Set(['ai_space','conversation','resource','automation']);
let client=null,cloudConfig=null,authUser=null,cache={projects:[],items:[],preferences:null},page='projects',picked='',tab='ai_space',waiting=false,waitingOwner=null,epoch=0,verificationSeq=0,terms='',importing=false,cloudProjectsAll=false;
const getProject=x=>cache.projects.find(p=>p.id===x);
const projectName=id=>getProject(id)?.name||'Sans projet';
const items=(kind,projectId)=>cache.items.filter(x=>(!kind||x.kind===kind)&&(projectId===undefined||x.project_id===projectId));
const status=x=>({todo:'À faire',doing:'En cours',review:'À vérifier',done:'Terminée',paused:'En pause'})[x]||x||'Non renseigné';
const empty=t=>'<p class="empty">'+H(t)+'</p>';
const pill=t=>'<span class="pill">'+H(t)+'</span>';
const btn=(title,action,ref='',style='')=>'<button type="button" data-action="'+H(action)+'" data-id="'+H(ref)+'" class="'+H(style)+'">'+H(title)+'</button>';
const card=(title,desc,action,id)=>'<button class="card" type="button" data-action="'+H(action)+'" data-id="'+H(id)+'"><div class="badge">'+H(title.slice(0,2).toUpperCase())+'</div><strong>'+H(title)+'</strong><small>'+H(desc)+'</small></button>';
function message(s,bad=false){const el=byId('toast');el.textContent=s;el.hidden=false;el.style.background=bad?'#873c40':'#1f3653';clearTimeout(message.timer);message.timer=setTimeout(()=>el.hidden=true,4200)}
function live(s){const el=byId('status');el.textContent=s;el.hidden=false}
let lastCloudRead='';
function clearPrivateView(){
 lastCloudRead='';page='projects';picked='';tab='ai_space';terms='';searchFilter='';toolTab='lab';cloudProjectsAll=false;
 waiting=false;waitingOwner=null;
 for(const id of ['cloud-side-projects','control-location','cloud-sync-state','auth-message','toast']){
  const el=byId(id);if(el)el.textContent='';
 }
 for(const id of ['cloud-sync-state','toast']){const el=byId(id);if(el)el.hidden=true}
 const email=byId('email');if(email)email.value='';
 document.querySelectorAll?.('.cloud-backup-dialog [data-cancel-backup]')?.forEach(button=>button.click());
 window.CONTROL_NAVIGATION?.close();
}
function visible(which){if(which==='auth')clearPrivateView();for(const id of ['setup','auth','workspace'])byId(id).hidden=id!==which;byId('status').hidden=true;byId('bottomnav').hidden=which!=='workspace';byId('account').hidden=which!=='workspace';byId('refresh').hidden=which!=='workspace';byId('nav-open-cloud').hidden=which!=='workspace';byId('nav-mobile-cloud').hidden=which!=='workspace';byId('control-location').hidden=which!=='workspace';byId('cloud-side').hidden=which!=='workspace';document.body?.classList?.toggle('shell-cloud-ready',which==='workspace');if(which!=='workspace')window.CONTROL_NAVIGATION?.close()}
const panel=(title,body)=>'<section class="surface"><h2>'+H(title)+'</h2>'+body+'</section>';
const header=(title,desc,actions='')=>'<div class="bar"><div><div class="eyebrow">ESPACE PRIVÉ CONTROL</div><h1>'+H(title)+'</h1><p class="muted">'+H(desc)+'</p></div><div class="btnrow">'+actions+'</div></div>';
const options=(xs,current)=>xs.map(x=>'<option value="'+H(x[0])+'" '+(x[0]===current?'selected':'')+'>'+H(x[1])+'</option>').join('');
const projectsOpts=(current='',emptyLabel='Sans projet')=>options([[ '', emptyLabel],...cache.projects.map(p=>[p.id,p.name])],current);
const input=(label,name,val='',type='text',rest='')=>'<label>'+H(label)+'<input name="'+H(name)+'" type="'+H(type)+'" value="'+H(val)+'" '+rest+'></label>';
const area=(label,name,val='',rest='')=>'<label>'+H(label)+'<textarea name="'+H(name)+'" '+rest+'>'+H(val)+'</textarea></label>';
const choose=(label,name,xs,current='')=>'<label>'+H(label)+'<select name="'+H(name)+'">'+options(xs,current)+'</select></label>';
const projSelect=(current='',emptyLabel='Sans projet')=>'<label>Projet<select name="project_id">'+projectsOpts(current,emptyLabel)+'</select></label>';
const kindOpt=(current='task')=>choose('Type de contenu','kind',Object.entries(names).map(([k,v])=>[k,v]),current);
const providerOpt=(current='ChatGPT')=>choose('IA / fournisseur','provider',[...new Set([...Object.keys(providers),...cache.items.filter(x=>x.kind==='ai_space').map(x=>x.provider).filter(Boolean),'Autre'])].map(x=>[x,x]),current);
// Before enabling private accounts, require an explicit independent CONTROL project review.
// This browser check supplements (but never replaces) actual Supabase RLS/Auth and user approval.
function safeClientConfig(v){
 try{
  if(!v||typeof v!=='object'||Array.isArray(v)||v.enabled!==true||v.independentProjectConfirmed!==true)return false;
  if(v.lastObservedBackendStatus?.databaseRead==='unavailable'||['INACTIVE','PAUSED'].includes(v.lastObservedBackendStatus?.value))return false;
  // Public configuration is not evidence of a completed security review.
  // Explicit, independent release gates are required before any SDK import.
  const required=['activeProjectVerified','authAccountsABVerified','jwtRlsABVerified','sessionRevocationVerified','accountDeletionVerified','redirectPkceVerified','crossDeviceVerified','launchApproved'];
  if(!v.launchChecks||typeof v.launchChecks!=='object'||Array.isArray(v.launchChecks)||required.some(k=>!Object.hasOwn(v.launchChecks,k)||v.launchChecks[k]!==true))return false;
  const url=new URL(v.supabaseUrl);
  if(url.protocol!=='https:'||url.username||url.password||url.port||url.search||url.hash||url.pathname!=='/')return false;
  if(!/^[a-z0-9-]+\.supabase\.co$/.test(url.hostname))return false;
  const ref=url.hostname.slice(0,-'.supabase.co'.length);
  // Hard-pin the verified, independent CONTROL Cloud project. A matching URL
  // and self-declared ref are not sufficient to prevent use of another database.
  if(ref!=='rvrmjjtdedidjnrkdery'||v.controlProjectRef!==ref)return false;
  const key=v.supabasePublishableKey;
  // Legacy JWTs can encode a service_role credential: never embed any JWT in this public client.
  // Modern sb_publishable_ keys are explicitly intended to be public, but still require RLS.
  return typeof key==='string'&&/^sb_publishable_[A-Za-z0-9_-]{12,}$/.test(key);
 }catch{return false}
}

function showCloudReadiness(cfg){
 const root=byId('cloud-readiness');
 if(!root)return;
 const required=[["activeProjectVerified","Projet CONTROL réactivé et son état contrôlé"],["authAccountsABVerified","Deux utilisateurs réels de recette authentifiés"],["jwtRlsABVerified","Accès JWT/PostgREST et isolation A/B vérifiés"],["sessionRevocationVerified","Déconnexion, renouvellement et révocation vérifiés"],["accountDeletionVerified","Suppression complète des comptes testée"],["redirectPkceVerified","Redirections autorisées et retour PKCE vérifiés"],["crossDeviceVerified","Recette navigateur, mobile et deuxième appareil réalisée"],["launchApproved","Autorisation explicite d'ouverture des connexions CONTROL"]];
 if(!cfg||typeof cfg!=='object'||Array.isArray(cfg)||typeof cfg.enabled!=='boolean'||!cfg.launchChecks||typeof cfg.launchChecks!=='object'||Array.isArray(cfg.launchChecks)||required.some(([id])=>!Object.hasOwn(cfg.launchChecks,id)||typeof cfg.launchChecks[id]!=='boolean')){
  root.innerHTML='<h2>État des comptes non vérifiable</h2><p role="status">La configuration est indisponible ou incomplète. Aucune condition de lancement ne peut être confirmée. Les connexions restent bloquées.</p><p><a class="button" href="./app.html">Réessayer la vérification</a></p>';return;
 }
 const observed=cfg?.lastObservedBackendStatus;
 const observedValue=observed?.value==='INACTIVE'?'INACTIVE':observed?.value==='ACTIVE_HEALTHY'?'ACTIVE_HEALTHY':'non vérifié';
 const observedDate=typeof observed?.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(observed.date)?observed.date:'date inconnue';
 const unavailable=observed?.databaseRead==='unavailable';
 const previous=typeof observed?.lastSuccessfulRead==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(observed.lastSuccessfulRead)?observed.lastSuccessfulRead:'date inconnue';
 const stages=required.map(([id,label])=>({label,verified:cfg?.launchChecks?.[id]===true&&!(id==='activeProjectVerified'&&unavailable)}));
 const passed=stages.filter(x=>x.verified).length;
 root.innerHTML='<h2>Ouverture des comptes : '+passed+' / '+stages.length+' contrôles</h2>'+
 '<p>État administratif du projet dédié : <strong>'+H(observedValue)+'</strong> · vérifié le '+H(observedDate)+'. Ceci n’est pas une mesure en direct.</p>'+
 (unavailable?'<p data-cloud-next><strong>Lecture de la base non confirmée.</strong> Le diagnostic signale une mise en veille. Dernière lecture réussie le '+H(previous)+'. Vous pouvez continuer à travailler sur cet appareil.</p>':observedValue==='ACTIVE_HEALTHY'&&cfg.launchChecks.activeProjectVerified&&!cfg.enabled?'<p data-cloud-next><strong>Serveur disponible au dernier relevé. Connexions fermées.</strong> Prochaine vérification : connecter deux comptes de test distincts et contrôler que chacun ne voit que ses propres projets.</p>':'')+
 '<ul class="cloud-release-gates">'+stages.map(x=>'<li><span aria-hidden="true">'+(x.verified?'✓':'○')+'</span><strong>'+H(x.label)+'</strong><small>'+(x.verified?'Attestation déclarée — preuve indépendante requise':'À vérifier avant ouverture')+'</small></li>').join('')+'</ul>'+
 '<p class="muted">Les contrôles déclarés dans un fichier public ne constituent jamais une preuve JWT/RLS ; une recette avec deux comptes réels est impérative. Aucune connexion ni dépense n’est lancée par cet écran.</p>'+(safeClientConfig(cfg)?'':'<p><strong>Connexions bloquées.</strong> Les conditions techniques de lancement ne sont pas toutes réunies.</p><p><a class="button" href="./app.html">Réessayer la vérification</a></p>');
}
async function boot(){live('Vérification de la configuration privée…');let cfg;
 try{const r=await fetch(CONFIG_URL,{cache:'no-store'});if(!r.ok)throw Error('not ready');cfg=await r.json();showCloudReadiness(cfg);if(!safeClientConfig(cfg))throw Error('not configured');cloudConfig=cfg;byId('google-login').hidden=(cfg.allowGoogleLogin!==true);if(cfg.allowRegistration!==true){document.querySelector('.auth-box h2').textContent='Se connecter à la bêta';document.querySelector('.auth-box .muted').textContent='Accès sur invitation uniquement. Les inscriptions publiques ne sont pas encore ouvertes.'}}catch{showCloudReadiness(cfg);visible('setup');return}
 try{live('Initialisation de la connexion sécurisée…');const {createClient}=await import(CDN);client=createClient(cfg.supabaseUrl,cfg.supabasePublishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}});
 client.auth.onAuthStateChange((event,s)=>{if(event==='SIGNED_OUT'||(event==='SIGNED_IN'&&authUser&&s?.user?.id!==authUser.id)){window.CONTROL_HELP?.reset();verificationSeq++;epoch++;authUser=null;waiting=false;waitingOwner=null;cache={projects:[],items:[],preferences:null};byId('page').innerHTML='';visible('auth');setTimeout(()=>verifiedSession(),0);return}if(event==='SIGNED_IN'||event==='TOKEN_REFRESHED'||event==='USER_UPDATED'){setTimeout(()=>verifiedSession(),0)}});
 await verifiedSession();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&authUser)verifiedSession()});
 }catch{visible('setup');const p=byId('setup').querySelector('.muted');p.textContent='La configuration est prête, mais la bibliothèque sécurisée ou le fournisseur d’authentification n’est pas joignable. Aucun compte n’a été créé.'}}
async function verifiedSession(){const token=++verificationSeq;try{const r=await client.auth.getUser();if(token!==verificationSeq)return;if(r.error||typeof r.data?.user?.id!=='string'||!r.data.user.id.trim()){epoch++;authUser=null;waiting=false;waitingOwner=null;cache={projects:[],items:[],preferences:null};byId('page').innerHTML='';const aside=byId('cloud-side-projects');if(aside)aside.textContent='';window.CONTROL_HELP?.reset();visible('auth');return}const changed=authUser?.id!==r.data.user.id;if(changed)epoch++;authUser=r.data.user;if(changed){clearPrivateView();window.CONTROL_HELP?.reset();waiting=false;waitingOwner=null;cache={projects:[],items:[],preferences:null};byId('page').innerHTML=panel('Connexion sécurisée','<p class="muted">Chargement des données du compte…</p>');live('Chargement de votre espace privé…')}visible('workspace');await reload()}catch{if(token===verificationSeq){epoch++;authUser=null;waiting=false;waitingOwner=null;cache={projects:[],items:[],preferences:null};byId('page').innerHTML='';const aside=byId('cloud-side-projects');if(aside)aside.textContent='';window.CONTROL_HELP?.reset();visible('auth')}}}
// Read all rows needed by the workspace, not only the first server page.
// Supabase can apply its own row cap; count checks prevent silent truncation.
async function loadCompleteCloudRows(table,owner,token,maxRows,read={}){
 const pageSize=400,rows=[],seen=new Set();let expected=null;
 for(let start=0;start<maxRows;start+=pageSize){
  if(read.expired||token!==epoch||authUser?.id!==owner)return null;
  const q=await client.from(table).select('*',{count:'exact'}).eq('owner_id',owner)
   .order('id',{ascending:true}).range(start,start+pageSize-1);
  if(read.expired||token!==epoch||authUser?.id!==owner)return null;
  if(q.error||!Array.isArray(q.data)||!Number.isSafeInteger(q.count)||q.count<0)
   throw Error('Lecture complète des données non vérifiée ('+table+').');
  if(q.count>maxRows)throw Error('Ce compte dépasse la limite d’affichage de '+maxRows+' lignes pour '+table+'. L’export complet reste disponible.');
  if(expected!==null&&expected!==q.count)
   throw Error('Les données ont changé pendant la synchronisation ('+table+'). Recommence.');
  expected=q.count;
  for(const row of q.data){
   if(row?.owner_id!==owner||typeof row?.id!=='string'||!row.id||seen.has(row.id))
    throw Error('Données incohérentes ou compte non vérifié ('+table+').');
   seen.add(row.id);rows.push(row);
  }
  if(rows.length===expected)return rows;
  if(q.data.length!==pageSize||rows.length>expected)
   throw Error('Synchronisation incomplète ('+table+'). Réessaie.');
 }
 throw Error('Limite de synchronisation atteinte ('+table+').');
}
async function reload(silent=false){if(!authUser||!client)return false;const owner=authUser.id;if(waiting&&waitingOwner===owner)return false;waiting=true;waitingOwner=owner;byId('refresh').disabled=true;const token=epoch;
 const indicator=byId('cloud-sync-state');
 if(indicator){indicator.hidden=false;indicator.textContent='Actualisation en cours…'}
 const read={expired:false};
 let timeout;
 try{
 const deadline=new Promise((_,reject)=>{
  timeout=globalThis.setTimeout(()=>{read.expired=true;reject(Error('Délai de lecture dépassé. Utilisez Actualiser pour réessayer.'))},20000);
 });
 const [projects,items,pref]=await Promise.race([deadline,Promise.all([loadCompleteCloudRows('control_projects',owner,token,5000,read),loadCompleteCloudRows('control_items',owner,token,10000,read),client.from('control_preferences').select('*').eq('owner_id',owner).maybeSingle()])]);
 if(token!==epoch||!authUser||authUser.id!==owner)return false;
 if(pref.error)throw Error('Accès aux préférences refusé : '+pref.error.message);
 if(projects===null||items===null)return false;
 if(pref.data&&pref.data.owner_id!==owner)
  throw Error('Isolation des préférences non confirmée : données privées non affichées.');
 const projectIds=new Set(projects.map(p=>p.id));
 if(items.some(row=>row.project_id!=null&&!projectIds.has(row.project_id)))
  throw Error('Les projets et leurs éléments ne concordent plus. Actualisez votre espace.');
 // Id-based pagination guarantees stable coverage; restore the established
 // recent-first visual order only after all pages have been verified.
 projects.sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
 items.sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
 cache={projects,items,preferences:pref.data||null};render();
 if(indicator){
  lastCloudRead=new Date().toLocaleString('fr-FR');
  indicator.textContent='Dernière lecture complète le '+lastCloudRead+' · Projets : '+projects.length+' · Éléments : '+items.length;
 }
 if(!silent)message('Espace synchronisé avec votre compte.');
 return true;
 }catch(e){if(token!==epoch||authUser?.id!==owner)return false;
 if(indicator)indicator.textContent=(lastCloudRead?'Les données affichées peuvent être anciennes. Dernière lecture complète le '+lastCloudRead+'. ':'Aucune lecture complète confirmée. ')+'Utilisez Actualiser avant de poursuivre.';
 if(!silent)message(e.message||'Impossible de synchroniser vos données.',true);if(!cache.projects.length&&!cache.items.length)byId('page').innerHTML=panel('Connexion indisponible','<p>Les données privées n’ont pas pu être chargées. Réessaie après vérification de la configuration et des règles d’accès.</p>'+btn('Réessayer','refresh'));return false}
 finally{read.expired=true;globalThis.clearTimeout(timeout);if(token===epoch&&waitingOwner===owner){waiting=false;waitingOwner=null;byId('refresh').disabled=false}}}
function nav(where,pid='',newTab='ai_space'){page=where;picked=pid;tab=newTab;window.scrollTo?.(0,0);render()}
function render(){if(!authUser)return;
 const aside=byId('cloud-side-projects');
 if(aside){
  const recent=cache.projects.slice().sort((a,b)=>(b.updated_at||'').localeCompare(a.updated_at||'')).slice(0,5);
  aside.innerHTML=recent.length?recent.map(p=>'<button type="button" class="shell-side-project-button" data-action="open-project" data-id="'+H(p.id)+'" aria-current="'+(page==='project'&&picked===p.id?'page':'false')+'">'+H(p.name)+'</button>').join(''):'<span class="shell-empty">Aucun projet pour le moment.</span>';
 }
 document.querySelectorAll('#cloud-side [data-page]').forEach(button=>{
  const active=button.dataset.page===page||(button.dataset.page==='projects'&&page==='project');
  button.setAttribute('aria-current',active?'page':'false');
 });
 const crumb=byId('control-location');
 if(crumb){
  const labels={projects:'Mes projets',inbox:'À traiter',manager:'Piloter avec CONTROL',tools:'Tous les outils',
   missions:'Missions',automations:'Automatisations',catalog:'Outils IA',deploy:'Mise en ligne',
   lab:'Laboratoire IA',command:'Commander mes IA',visios:'Visios',account:'Mon compte'};
  const project=getProject(picked);
  const t=({ai_space:'Espaces IA',conversation:'Conversations',task:'Actions',resource:'Ressources',
    mission:'Missions',automation:'Automatisations',report:'Bilans',decision:'Décisions',
    note:'Notes',event:'Calendrier',expense:'Budget',income:'Revenus'})[tab]||'Espaces IA';
  const label=page==='project'?(project?.name||'Projet')+' / '+t:labels[page]||'Mes projets';
  crumb.innerHTML='<span>Vous êtes ici</span><strong>'+H(label)+'</strong>'+
   (page!=='projects'?'<button type="button" data-action="projects">← Projets</button>':'');
 }
 document.querySelectorAll('#bottomnav [data-page]').forEach(b=>{const k=b.dataset.page;const active=k==='projects'&&(page==='projects'||page==='project')||k==='inbox'&&page==='inbox'||k==='manager'&&page==='manager'||k==='tools'&&!['projects','project','inbox','manager'].includes(page);b.setAttribute('aria-current',active?'page':'false')});const fns={projects:projectsPage,project:projectPage,inbox:inboxPage,missions:missionsPage,automations:automationsPage,manager:managerPage,tools:toolsPage,account:accountPage,catalog:catalogPage,deploy:deployPage,lab:labPage,command:commandPage,visios:visiosPage};byId('page').innerHTML=(fns[page]||projectsPage)();
 if(page==='visios'){
   const root=byId('visios-root');if(!window.CONTROL_VISIOS){root.textContent='Module visio indisponible. Actualise CONTROL.';return}
   const mountedSession=mutationSession();
   window.CONTROL_VISIOS.mount(root,{mode:'cloud',allowInlineVideo:false,projectId:picked,projects:cache.projects,
    list:()=>!mountedSession.current()?[]:cache.items.filter(i=>i.kind==='event'&&i.details?.controlVisio===true).map(i=>({
      id:i.id,title:i.title,projectId:i.project_id||'',type:i.details.type,provider:i.provider,
      startsAt:i.due_at,minutes:Number(i.details.minutes)||30,url:i.url,notes:i.body||'',updatedAt:i.updated_at
    })),
    create:async(m)=>{
     if(!mountedSession.current())return false;
      const session=mutationSession(),owner=session.owner;
      if(m.projectId&&!getProject(m.projectId))throw Error('Projet inaccessible.');
      const payload={owner_id:owner,project_id:m.projectId||null,kind:'event',provider:m.provider,title:m.title,
       url:m.url,body:'',status:'todo',due_at:m.startsAt,details:{controlVisio:true,type:m.type,minutes:m.minutes}};
      const result=await client.from('control_items').insert(payload).select('*').single();
      if(!session.current())return false;
      if(result.error||!result.data?.id||result.data.owner_id!==owner||(result.data.project_id||null)!==(payload.project_id||null))throw Error('Enregistrement refusé ou projet/propriétaire incohérent : '+(result.error?.message||'actualise.'));
      cache.items.unshift(result.data);return true;
    },
    update:async(m,fields)=>{
     if(!mountedSession.current())return false;
      const session=mutationSession(),owner=session.owner,row=cache.items.find(i=>i.id===m.id&&i.owner_id===owner&&i.details?.controlVisio===true);
      if(!owner||!row)throw Error('Rendez-vous non accessible.');
      const q=await client.from('control_items').update({body:fields.notes,updated_at:new Date().toISOString()})
        .eq('id',row.id).eq('owner_id',owner).eq('updated_at',row.updated_at).select('*').single();
      if(!session.current())return false;
      if(q.error||q.data?.id!==row.id||q.data.owner_id!==owner)throw Error('Fiche modifiée ailleurs ou identité du rendez-vous non confirmée. Actualise.');
      Object.assign(row,q.data);return true;
    },
    remove:async(m)=>{
     if(!mountedSession.current())return false;
      const session=mutationSession(),owner=session.owner,row=cache.items.find(i=>i.id===m.id&&i.owner_id===owner&&i.details?.controlVisio===true);
      if(!owner||!row)throw Error('Fiche non accessible.');
      const q=await client.from('control_items').delete().eq('id',row.id).eq('owner_id',owner)
        .eq('updated_at',row.updated_at).select('id,owner_id').single();
      if(!session.current())return false;
      if(q.error||q.data?.id!==row.id||q.data.owner_id!==owner)throw Error('Suppression refusée ou identité du rendez-vous non confirmée.');
      cache.items=cache.items.filter(x=>x.id!==row.id);return true;
    }
   });return;
 }
 if(page==='command'){
  const target=byId('command-root');
  if(!window.CONTROL_MULTI_AI){target.textContent='Poste de commande indisponible. Actualise CONTROL.';return}
  const mountedSession=mutationSession();
   window.CONTROL_MULTI_AI.mount(target,{mode:'cloud',projectId:picked,projects:cache.projects,
   listMissions:projectId=>!mountedSession.current()?[]:cache.items.filter(x=>x.project_id===projectId&&x.kind==='mission'&&['Claude','Gemini'].includes(x.provider)).map(x=>({
     id:x.id,provider:x.provider,projectId:x.project_id,title:x.title,prompt:x.body,
     status:x.status||'todo',result:String(x.details?.result||''),proofUrl:String(x.details?.proofUrl||''),
     resultOrigin:x.details?.origin==='api'?'api':'manual',updatedAt:x.updated_at,url:x.url||''
   })),
   providerURL:(projectId,provider)=>!mountedSession.current()?'':cache.items.find(x=>x.project_id===projectId&&x.kind==='ai_space'&&x.provider===provider&&safeURL(x.url))?.url||providers[provider]||'',
   canDispatch:()=>mountedSession.current()&&cloudConfig?.aiDispatchEnabled===true,
   dispatchMission:async(m)=>{
     if(!mountedSession.current())return false;
     if(cloudConfig?.aiDispatchEnabled!==true)throw Error('Envoi API non autorisé.');
     const session=mutationSession(),owner=session.owner;
     if(!cache.items.some(x=>x.id===m.id&&x.owner_id===owner&&x.kind==='mission'&&['Claude','Gemini'].includes(x.provider)))throw Error('Mission introuvable dans ce compte.');
     const q=await client.functions.invoke('control-ai-dispatch',{body:{missionId:m.id,approved:true}});
     if(!session.current())return false;
     if(q.error||q.data?.ok!==true)throw Error(q.data?.error||q.error?.message||'Erreur de connexion au backend.');
     const fresh=await client.from('control_items').select('*').eq('id',m.id).eq('owner_id',owner).single();
     if(!session.current())return false;
     if(fresh.error||fresh.data?.id!==m.id||fresh.data.owner_id!==owner)throw Error('Réponse exécutée, mais relecture du résultat indisponible. Actualise le projet.');
     const local=cache.items.find(x=>x.id===m.id&&x.owner_id===owner);if(local)Object.assign(local,fresh.data);return true;
   },
   createMission:async({projectId,provider,title,prompt})=>{
     if(!mountedSession.current())return false;
     const session=mutationSession(),owner=session.owner;if(!getProject(projectId))throw Error('Projet indisponible pour ce compte.');
     if(!['Claude','Gemini'].includes(provider)||prompt.length>30000)throw Error('Mission non valide.');
     if(cache.items.some(x=>x.project_id===projectId&&x.provider===provider&&x.kind==='mission'&&x.body===prompt))return false;
     const payload={owner_id:owner,project_id:projectId,kind:'mission',provider,title:title.slice(0,200),body:prompt,status:'todo',details:{origin:'manual',source:'CONTROL: préparée non envoyée'}};
     const q=await client.from('control_items').insert(payload).select('*').single();
     if(!session.current())return false;
     if(q.error||!q.data?.id||q.data.owner_id!==owner||q.data.project_id!==projectId)throw Error('Enregistrement refusé ou projet/propriétaire incohérent : '+(q.error?.message||'actualise.'));
     cache.items.unshift(q.data);return true;
   },
   updateMission:async(m,patch)=>{
     if(!mountedSession.current())return false;
     const session=mutationSession(),owner=session.owner,original=cache.items.find(x=>x.id===m.id&&x.owner_id===owner&&x.kind==='mission');
     if(!owner||!original)throw Error('Mission inaccessible dans ce compte.');
     if(patch.result.length>14000)throw Error('Résultat trop long.');
     const updated_at=new Date().toISOString();
     const details={...(original.details||{}),result:patch.result,proofUrl:patch.proofUrl,origin:'manual',resultUpdatedAt:updated_at};
     const q=await client.from('control_items').update({status:patch.status,details,updated_at})
       .eq('id',original.id).eq('owner_id',owner).eq('updated_at',original.updated_at).select('*').single();
     if(!session.current())return false;
     if(q.error||q.data?.id!==original.id||q.data.owner_id!==owner||q.data.project_id!==original.project_id)throw Error('Modification concurrente ou identité de mission incohérente. Actualise les données puis réessaie.');
     Object.assign(original,q.data);return true;
   }
  });return;
 }
 if(page==='lab'){
  const root=byId('lab-root');if(!window.CONTROL_LAB){root.textContent='Laboratoire IA indisponible. Actualise la page.';return}
  const mountedSession=mutationSession();
   window.CONTROL_LAB.mount(root,{mode:'cloud',projectId:picked,projects:cache.projects,
   getProject:(projectId)=>{
    if(!mountedSession.current())return{};
    const p=getProject(projectId);if(!p)return{};
    const rows=cache.items.filter(x=>x.project_id===projectId);
    return{context:[
      ...rows.filter(x=>x.kind==='task'&&x.status!=='done').slice(0,5).map(x=>'Action ouverte : '+x.title+' ('+x.status+')'),
      ...rows.filter(x=>x.kind==='mission'&&x.status!=='done').slice(0,4).map(x=>'Mission '+x.provider+' : '+x.title+' ('+x.status+')'),
      ...rows.filter(x=>x.kind==='decision').slice(0,3).map(x=>'Décision : '+x.title+' — '+String(x.body||'').slice(0,140))
    ],reports:rows.filter(x=>x.kind==='report').slice(0,3).map(x=>x.provider+' : '+x.body)}
   },
   providerURL:(projectId,provider)=>!mountedSession.current()?'':cache.items.find(x=>x.project_id===projectId&&x.kind==='ai_space'&&x.provider===provider&&safeURL(x.url))?.url||providers[provider]||'',
   saveMission:async({projectId,provider,title,instruction})=>{
     if(!mountedSession.current())return false;
    const session=mutationSession(),owner=session.owner;if(!getProject(projectId))throw Error('Connecte-toi à ton projet avant de créer la mission.');
    if(instruction.length>29000)throw Error('Brief trop long pour la base de données CONTROL Cloud.');
    if(cache.items.some(x=>x.project_id===projectId&&x.kind==='mission'&&x.provider===provider&&x.body===instruction))return false;
    const row={owner_id:owner,project_id:projectId,kind:'mission',title:String(title).slice(0,200),body:instruction,provider,status:'todo'};
    const result=await client.from('control_items').insert(row).select('id,owner_id,project_id').single();
    if(!session.current())return false;
    if(result.error||!result.data||!result.data.id||result.data.owner_id!==owner||result.data.project_id!==projectId)
     throw Error('Création de mission non confirmée pour ce compte et ce projet : actualise avant de recommencer.');
    if(await reload(true)===false&&session.current())
     throw Error('Mission enregistrée, mais synchronisation non vérifiée : actualise avant de recommencer.');
    return session.current();
   }
  });return;
 }
 if(page==='catalog'||page==='deploy'){
  const root=byId(page==='catalog'?'catalog-root':'deploy-root');
  const extension=page==='catalog'?window.CONTROL_TOOL_CATALOG:window.CONTROL_DEPLOY_GUIDES;
  if(!extension){root.innerHTML='<div class="hint">Les ressources sont momentanément indisponibles. Réessaie plus tard.</div>';return}
  const mountedSession=mutationSession();
   extension.mount(root,{mode:'cloud',projectId:picked,projects:cache.projects,
   onOpenDeploy:(project)=>nav('deploy',project||''),
   isSaved:(tool,project)=>mountedSession.current()&&cache.items.some(x=>x.project_id===project&&x.kind==='resource'&&(x.details?.catalogToolId===tool.id||x.url===tool.url)),
   onAdd:async (tool,project)=>{
     if(!mountedSession.current())return false;
    const session=mutationSession(),owner=session.owner;
    if(!cache.projects.some(p=>p.id===project&&p.owner_id===owner))throw Error('Sélectionne un projet de ton compte.');
    if(cache.items.some(x=>x.project_id===project&&x.kind==='resource'&&(x.details?.catalogToolId===tool.id||x.url===tool.url)))return false;
    const object={owner_id:owner,project_id:project,kind:'resource',title:tool.name,provider:'CONTROL Bibliothèque',url:tool.url,body:(tool.summary||'')+(tool.useCase?'\nCas pratique : '+tool.useCase:''),details:{catalogToolId:tool.id,category:tool.category,course:tool.courses?.[0]||''}};
    const result=await client.from('control_items').insert(object).select('*').single();
    if(!session.current())return false;
    if(result.error||!result.data||!result.data.id||result.data.owner_id!==owner||result.data.project_id!==project)
     throw Error('Enregistrement refusé ou projet/propriétaire incohérent : '+(result.error?.message||'actualise.'));
    cache.items.unshift(result.data);message('Outil enregistré dans les ressources du projet.');return true;
   }
  });
 }for(const b of document.querySelectorAll('#bottomnav button'))b.classList.toggle('active',(page==='project'?'projects':page)===b.dataset.page)}
function projectCard(p){const related=items(null,p.id),open=related.filter(x=>x.kind==='task'&&x.status!=='done').length;return card(p.name,(p.category||'Projet')+' · '+related.length+' élément(s) · '+open+' action(s)','open-project',p.id)}
function projectForm(){return '<form id="project-form">'+input('Nom du projet','name','','text','required minlength="2" maxlength="140"')+input('Catégorie','category','','text','maxlength="70" placeholder="Entreprise, formation, personnel…"')+area('Description et objectifs','description','','maxlength="6000"')+'<button class="primary" type="submit">Créer le projet</button></form>'}
function projectsPage(){
 const recent=cache.projects.slice().sort((a,b)=>(b.updated_at||'').localeCompare(a.updated_at||''));
 const visible=cloudProjectsAll?recent:recent.slice(0,6);
 return '<div class="shell-dashboard">'+
 '<div class="shell-dashboard-top"><div><span class="shell-dashboard-eyebrow">ESPACE PRIVÉ</span><h1>Votre espace de travail.</h1><p>Projets, actions et missions regroupés dans un seul espace.</p></div>'+btn('+ Nouveau projet','toggle-project-form','','primary')+'</div>'+
 '<section class="shell-feature-grid" aria-label="Démarrer une action">'+
 '<article class="shell-feature-primary"><div><span class="shell-feature-tag">AUJOURD’HUI</span><h2>Votre prochaine étape<br>commence ici.</h2><p>Retrouvez un projet, préparez une mission ou suivez les actions qui demandent votre attention.</p></div><button type="button" data-control-nav-open>Explorer les fonctions ↗</button></article>'+
 '<div class="shell-feature-aside"><h2>Accès directs</h2>'+
 '<button type="button" class="shell-action" data-action="inbox"><span class="shell-action-glyph">✓</span><span><strong>Actions à traiter</strong><small>Priorités et échéances</small></span></button>'+
 '<button type="button" class="shell-action" data-action="manager"><span class="shell-action-glyph">◈</span><span><strong>Centre de pilotage</strong><small>Bilans et prochaines étapes</small></span></button>'+
 '<button type="button" class="shell-action" data-action="visios"><span class="shell-action-glyph">▤</span><span><strong>Visios et réunions</strong><small>Liens et rendez-vous</small></span></button>'+
 '</div></section>'+
 '<section class="clarity-projects shell-dashboard-section"><div class="row clarity-listhead"><div><span class="shell-dashboard-eyebrow">VOS ESPACES</span><h2>Projets <span class="clarity-count">'+cache.projects.length+'</span></h2></div></div>'+
 '<div class="shell-project-toolbar"><input class="search" id="project-search" placeholder="Rechercher un projet…" type="search" aria-label="Rechercher un projet"></div>'+
 '<section id="new-project" class="surface" hidden><h2>Créer un projet</h2>'+projectForm()+'</section>'+
 '<div id="project-list" class="grid clarity-cards shell-projects-list">'+(visible.length?visible.map(projectCard).join(''):'')+'</div>'+
 (!cache.projects.length?panel('Commencer dans CONTROL',empty('Crée ton premier projet pour y organiser tes IA et ressources.')+btn('Créer mon projet','toggle-project-form','', 'primary')):'')+
 (cache.projects.length>6?'<div class="clarity-more">'+btn(cloudProjectsAll?'Afficher moins de projets':'Afficher tous les projets ('+cache.projects.length+')','projects-more')+'</div>':'')+
 '</section></div>';
}
function projectPage(){
 const p=getProject(picked);if(!p)return projectsPage();const t=tab;
 const choices=[['ai_space','Espaces IA'],['conversation','Conversations'],['task','Actions'],['resource','Ressources']];
 const additional=[['mission','Missions'],['automation','Automatisations'],['report','Bilans'],['decision','Décisions'],['note','Notes'],['event','Calendrier'],['expense','Budget'],['income','Revenus']];
 const advanced=additional.some(x=>x[0]===t);
 const showAdvanced=advanced||!(typeof window.matchMedia==='function'&&window.matchMedia('(max-width:720px)').matches);
 const relevant=items(t,p.id);return '<a class="back" href="#" data-action="projects">← Tous les projets</a>'+header(p.name,p.description||p.category||'Espace de travail privé',
 btn('+ Ajouter','toggle-item-form')+' '+btn('Modifier','edit-project',p.id))+
 '<div class="control-wayfinding"><p><strong>Dans ce projet :</strong> les rubriques et les outils restent accessibles ici.</p><button type="button" data-control-nav-open data-control-nav-category="project">⌕ Chercher une rubrique</button></div><div class="clarity-work-nav shell-project-navigation"><div class="shell-project-label">Rubriques principales</div><div class="tabbar">'+choices.map(([key,label])=>'<button type="button" data-action="project-tab" data-id="'+key+'" class="'+(key===t?'selected':'')+'">'+label+'</button>').join('')+'</div>'+ '<details class="clarity-more-tabs shell-project-more" '+(showAdvanced?'open':'')+'><summary>Autres fonctions du projet'+(advanced?' · '+H(additional.find(x=>x[0]===t)?.[1]):'')+' <span class="shell-nav-count">8</span></summary><div class="clarity-advanced">'+additional.map(([key,label])=>'<button type="button" data-action="project-tab" data-id="'+key+'" aria-current="'+(key===t?'page':'false')+'">'+label+'</button>').join('')+'</div></details></div>'+
 '<section id="new-item" class="surface" hidden><h2>Nouvel élément · '+H(names[t])+'</h2>'+itemForm(t,p.id)+'</section>'+
 '<div class="surface"><div class="row"><h2>'+H(names[t])+'</h2>'+pill(relevant.length+' élément(s)')+'</div>'+
 (relevant.length?relevant.map(itemRow).join(''):empty('Aucun élément dans cette catégorie. Ajoute une conversation, un dossier ou une tâche pour démarrer.'))+'</div>'+
 (t==='ai_space'?panel('Connecter vos projets ChatGPT, Claude et Gemini','<p class="muted">Associe ici les URL de tes espaces privés. Leur contenu reste dans l’application officielle du fournisseur. Les abonnements ChatGPT, Claude et Gemini ne donnent pas automatiquement accès à leurs API.</p><div class="btnrow">'+Object.entries(providers).map(([p,u])=>ext(u,'Ouvrir '+p)).join('')+'</div>'):'')+
 '<details class="clarity-helpnote"><summary>Outils du projet · Laboratoire IA, bibliothèques et publication</summary><div class="btnrow" style="margin-top:12px">'+btn('Visios','visios',p.id)+btn('Commander mes IA','command',p.id)+btn('Laboratoire IA','lab',p.id)+btn('Bibliothèques IA','catalog',p.id)+btn('Mettre en ligne','deploy',p.id)+'</div></details>'+
 '<section id="project-editor" class="surface" hidden></section>'}
function itemForm(kind,proj='',item=null){const i=item||{},type=kind||'task',p=proj||i.project_id||'';
 return '<form data-form="save-item" data-record="'+H(i.id||'')+'"><input type="hidden" name="kind" value="'+H(type)+'"><input type="hidden" name="project_id" value="'+H(p)+'">'+
 input('Titre','title',i.title||'','text','required maxlength="200"')+
 providerOpt(i.provider||'ChatGPT')+
 input('URL du projet, document ou conversation (facultatif)','url',i.url||'','url','placeholder="https://…" maxlength="2100"')+
 area(type==='automation'?'Objectif et règles de l’automatisation':'Description, consignes, notes et résultat','body',i.body||'','rows="5" maxlength="30000"')+
 '<div class="formgrid">'+choose('Statut','status',[['','Non renseigné'],['todo','À faire'],['doing','En cours'],['review','À vérifier'],['done','Terminé'],['paused','En pause']],i.status||'')+
 input('Échéance / prochaine exécution (facultatif)','due_at',i.due_at?.slice(0,16)||'','datetime-local')+'</div>'+
 (type==='automation'?'<div class="formgrid">'+input('Modèle IA (si connu)','model',i.details?.model||'','text','maxlength="100" placeholder="Non vérifié"')+input('Quotas / type d’utilisation','quota',i.details?.quota||'','text','maxlength="160" placeholder="Non vérifié"')+'</div>'+area('Contraintes spécifiques','constraints',i.details?.constraints||'','rows="3" maxlength="6000"')+
 '<p class="hint">Cette fiche n’édite pas une automatisation réelle sur ChatGPT, Claude ou Gemini. Utilise son lien officiel pour la modifier.</p>':'')+
 '<button type="submit" class="primary">'+(item?'Enregistrer les modifications':'Ajouter à mon projet')+'</button></form>'}
function itemRow(i){return '<div class="item"><div><strong>'+H(i.title)+'</strong><span class="muted">'+H(i.provider||names[i.kind])+' · '+H(status(i.status))+' · '+fmt(i.updated_at)+'</span>'+
 (i.body?'<p>'+H(truncate(i.body,260))+'</p>':'')+(i.due_at?'<span class="muted">Échéance : '+fmt(i.due_at)+'</span>':'')+
 (i.kind==='automation'?'<span class="muted">Modèle : '+H(i.details?.model||'Non vérifié')+' · Quotas : '+H(i.details?.quota||'Non vérifiés')+'</span>':'')+'</div><div class="btnrow">'+ext(i.url,'Ouvrir')+btn('Éditer','edit-item',i.id,'small')+btn('×','delete-item',i.id,'danger small')+'</div></div>'}
function itemEditor(item){return '<div class="surface" id="inline-edit"><div class="row"><h2>Modifier · '+H(item.title)+'</h2>'+btn('Fermer','close-editor')+'</div>'+itemForm(item.kind,item.project_id,item)+'</div>'}
function summary(){const active=items('task').filter(x=>x.status!=='done').length,progress=items('mission').filter(x=>x.status!=='done').length,needs=items('mission').filter(x=>x.status==='review').length;return '<div class="stats"><div class="stat"><b>'+active+'</b><span>Actions ouvertes</span></div><div class="stat"><b>'+progress+'</b><span>Missions actives</span></div><div class="stat"><b>'+needs+'</b><span>À vérifier</span></div></div>'}
function inboxPage(){const list=items('task').filter(x=>x.status!=='done').sort((a,b)=>(a.due_at||'9999').localeCompare(b.due_at||'9999'));
 return header('À traiter','Toutes tes actions et validations enregistrées.')+summary()+panel('Boîte universelle',list.length?list.map(x=>'<div class="item"><div><strong>'+H(x.title)+'</strong><span class="muted">'+H(projectName(x.project_id))+' · '+H(status(x.status))+(x.due_at?' · '+fmt(x.due_at):'')+'</span></div><div class="btnrow">'+btn('Terminer','mark-done',x.id)+btn('Projet','open-project',x.project_id)+'</div></div>').join(''):empty('Aucune action ouverte enregistrée. Les notifications Gmail ou des IA ne sont pas encore synchronisées.'))+
 panel('Nouvelle action','<form data-form="save-item">'+input('Action','title','','text','required maxlength="200"')+projSelect('','Aucun projet')+'<input type="hidden" name="kind" value="task">'+input('Échéance','due_at','','datetime-local')+area('Instructions et preuve','body','','maxlength="30000"')+'<button class="primary" type="submit">Ajouter à la boîte</button></form>')+
 '<div class="hint">Il s’agit d’une boîte de réception CONTROL ; l’accès aux messages Gmail, aux tâches privées ChatGPT et aux alertes Claude exige des connexions supplémentaires.</div>'}
function missionsPage(){const list=items('mission');return header('Missions multi-IA','Préparer les missions et retrouver leur statut dans tous les projets.')+summary()+
 panel('Piloter Claude et Gemini','<p>Prépare une mission commune et rassemble chaque résultat dans son projet.</p>'+btn('Ouvrir le poste multi-IA','command','','primary'))+
 panel('Nouvelle mission','<form data-form="save-item">'+input('Mission','title','','text','required maxlength="200"')+projSelect('', 'Choisir un projet')+'<input type="hidden" name="kind" value="mission">'+providerOpt()+area('Consignes à transmettre','body','','required maxlength="30000"')+'<input type="hidden" name="status" value="todo"><button type="submit" class="primary">Enregistrer la mission</button></form>')+
 panel('Suivi des missions',list.length?list.map(i=>'<div class="item"><div><strong>'+H(i.title)+'</strong><span class="muted">'+H(projectName(i.project_id))+' · '+H(i.provider||'IA')+' · '+H(status(i.status))+'</span><p>'+H(truncate(i.body,300))+'</p></div><div class="btnrow">'+btn('Copier','copy-mission',i.id)+btn('Modifier','edit-item',i.id)+ext(providers[i.provider]||'',i.provider||'IA')+'</div></div>').join(''):empty('Aucune mission enregistrée.'))+'<div id="edit-slot"></div>'+
 panel('Orchestration','<p class="muted">Lance une IA depuis son application officielle. CONTROL ne dispose pas ici d’accès API aux abonnements privés et ne peut pas envoyer automatiquement des instructions à tous les fournisseurs.</p>'+btn('Préparer la répartition de quatre missions','mission-template'))}
function automationsPage(){const list=items('automation');return header('Automatisations','Inventaire personnel des tâches par IA ; modifications réelles chez le fournisseur.')+
 '<div class="grid">'+Object.entries(providers).map(([p,u])=>'<div class="card"><strong>'+H(p)+'</strong><small>'+list.filter(x=>x.provider===p).length+' automatisation(s) référencée(s)</small><div style="margin-top:16px">'+ext(u,'Gérer chez '+p)+'</div></div>').join('')+'</div>'+
 panel('Référencer une automatisation','<form data-form="save-item">'+input('Nom','title','','text','required maxlength="200"')+projSelect('', 'Sans projet')+'<input type="hidden" name="kind" value="automation">'+providerOpt()+input('Lien vers la tâche / conversation','url','','url')+
 area('Objectif et règles','body','','required maxlength="30000"')+'<div class="formgrid">'+input('Modèle (si connu)','model','','text','maxlength="100"')+input('Quotas / type d’utilisation','quota','','text','maxlength="160"')+'</div>'+area('Contraintes','constraints','','rows="3" maxlength="6000"')+input('Prochaine exécution','due_at','','datetime-local')+'<button class="primary">Enregistrer la fiche</button></form>')+
 panel('Automatisations associées',list.length?list.map(itemRow).join(''):empty('Aucune tâche planifiée renseignée. Rien n’est synchronisé automatiquement avec les comptes IA.'))+'<div id="edit-slot"></div>'}
function managerPage(){const projects=cache.projects,checks=items('report'),tasks=items('task'),missions=items('mission');
 let body='<div class="hint">Synthèse vérifiable des données de ce compte CONTROL. Ce n’est pas un modèle IA : les conversations privées de ChatGPT, Claude, Gemini et Codex ne sont pas automatiquement lues.</div>'+
 summary()+panel('Chef de projet central','<form id="manager-form">'+choose('Projet','project',[['','Tous les projets'],...projects.map(p=>[p.id,p.name])],'')+
 input('Votre question','question','','text','required maxlength="800" placeholder="Où en est UCP ? Que reste-t-il à faire ?"')+'<div class="btnrow"><button class="primary">Faire le point</button>'+btn('Copier un contexte pour ChatGPT','copy-context')+'</div></form><div id="manager-output"></div>')+
 panel('Derniers bilans disponibles',checks.length?checks.slice(0,12).map(x=>'<div class="item"><div><strong>'+H(x.title)+'</strong><span class="muted">'+H(projectName(x.project_id))+' · '+H(x.provider)+' · '+fmt(x.created_at)+'</span><p>'+H(truncate(x.body,360))+'</p></div>'+ext(x.url,'Source')+'</div>').join(''):empty('Aucun bilan enregistré. Ajoute les comptes rendus autorisés de tes IA depuis les projets.'));
 return header('CONTROL IA','Coordination centrale de tes propres données.')+body}
function managerAnswer(question,proj){const chosen=proj?[getProject(proj)].filter(Boolean):cache.projects;const q=question.toLowerCase();let out='SYNTHÈSE DES DONNÉES CONTROL\n\n';
 for(const p of chosen.slice(0,30)){const group=cache.items.filter(x=>x.project_id===p.id),done=group.filter(x=>x.kind==='task'&&x.status==='done').length,remaining=group.filter(x=>x.kind==='task'&&x.status!=='done').length,ms=group.filter(x=>x.kind==='mission'),reports=group.filter(x=>x.kind==='report').slice(0,3);
 out+=p.name+'\n• Actions : '+remaining+' ouvertes, '+done+' terminées dans CONTROL.\n• Missions : '+ms.filter(x=>x.status!=='done').length+' en cours/à lancer.\n';
 if(q.includes('priorit')||q.includes('faire')||q.includes('suite'))out+='• Priorités renseignées : '+group.filter(x=>x.kind==='task'&&x.status!=='done').slice(0,5).map(x=>x.title).join(' ; ')+'\n';
 for(const r of reports)out+='• Bilan '+r.provider+' ('+fmt(r.updated_at)+') : '+truncate(r.body,260)+'\n';
 const delivered=ms.filter(x=>x.details?.result).sort((a,b)=>String(b.updated_at||'').localeCompare(String(a.updated_at||''))).slice(0,4);
 for(const m of delivered)out+='• Résultat mission '+m.provider+' ('+fmt(m.updated_at)+', '+(m.details?.origin==='api'?'réponse API CONTROL':'saisie manuelle')+', '+(m.status||'à vérifier')+') : '+truncate(m.details.result,330)+'\n';
 if(!reports.length&&!delivered.length)out+='• Aucun bilan ni résultat IA enregistré dans ce compte.\n';
 out+='\n'}
 if(!chosen.length)out+='Aucun projet personnel disponible.\n';
 return out+'Source : données privées de ton compte CONTROL uniquement. Aucun accès automatique aux historiques privés des autres fournisseurs. Les résultats manuels nécessitent une vérification indépendante.'}

let toolTab='lab',searchFilter='';
function toolsPage(){
 const groups=[
  ['Créer et publier',[['command','Commander Claude & Gemini'],['lab','Laboratoire IA'],['catalog','Bibliothèques IA'],['deploy','Mise en ligne']]],
  ['Organiser',[['visios','Visios et rendez-vous'],['library','Ressources'],['calendar','Calendrier'],['memory','Décisions']]],
  ['Suivre et protéger',[['budget','Finances'],['search','Recherche'],['backup','Sauvegardes']]]
 ];
 let body='<div class="clarity-cloud-tools">'+groups.map(([group,links])=>
  '<details class="clarity-toolgroup" '+(links.some(([key])=>key===toolTab)?'open':'')+'><summary><strong>'+H(group)+'</strong><span class="clarity-chevron">⌄</span></summary><div class="clarity-toolcards">'+
  links.map(([key,label])=>'<button type="button" class="clarity-tool-link" data-action="tool-tab" data-id="'+key+'" aria-current="'+(toolTab===key?'page':'false')+'"><strong>'+H(label)+'</strong><span aria-hidden="true">→</span></button>').join('')+'</div></details>'
 ).join('')+'</div>';
 if(toolTab==='visios'){body+=panel('Visioconférences et rendez-vous','<p>Réunions internes, appels clients et prospects. Partage des invitations et liens Google Meet, Zoom ou Teams.</p>'+btn('Organiser une visio','visios','','primary'));}
 else if(toolTab==='command'){body+=panel('Commander Claude et Gemini','<p>Prépare les missions, ouvre les IA concernées et centralise les résultats.</p>'+btn('Ouvrir le poste multi-IA','command','','primary'));}
 else if(toolTab==='lab'){body+=panel('Atelier de production IA','<p>Briefs avec contexte, comparaison des réponses, audit HTML, contrôle JSON, versions, recettes et masquage des secrets.</p>'+btn('Ouvrir le Laboratoire','lab','','primary'));}
 else if(toolTab==='catalog'){body+=panel('Bibliothèques IAgile','<p>Explore 87 outils IA : moteurs 3D, agents, automatisations, recherche et productivité.</p>'+btn('Explorer les bibliothèques','catalog','','primary'));}
 else if(toolTab==='deploy'){body+=panel('Guides de publication','<p>10 tutoriels détaillés pour GitHub Pages, IONOS, Vercel, Netlify, Cloudflare Pages et autres hébergeurs. Prompts IA et checklist de production.</p>'+btn('Voir les guides de mise en ligne','deploy','','primary'));}
 else if(toolTab==='library'){
  const list=items('resource').filter(x=>(x.title+' '+x.url+' '+projectName(x.project_id)).toLowerCase().includes(searchFilter.toLowerCase()));
  body+=panel('Bibliothèque · tous les projets',
   '<input id="tool-search" type="search" value="'+H(searchFilter)+'" placeholder="Rechercher un titre ou un lien…" aria-label="Recherche documentaire">'+
   '<div id="tool-results">'+(list.length?list.map(itemRow).join(''):empty('Aucune ressource correspondante.'))+'</div>')+
   panel('Ajouter une ressource','<form data-form="save-item">'+input('Nom','title','','text','required maxlength="200"')+projSelect()+
   '<input name="kind" value="resource" type="hidden">'+input('Adresse du document','url','','url','required placeholder="https://drive.google.com/…"')+
   '<button class="primary">Ajouter le document</button></form>')+
   panel('Services externes','<div class="btnrow">'+ext('https://drive.google.com/','Google Drive')+ext('https://github.com/','GitHub')+
   '</div><p class="muted">Les fichiers privés ne sont pas synchronisés depuis ces services.</p>');
 }
 else if(toolTab==='calendar'){
  const records=items('event').sort((a,b)=>(a.due_at||'9999').localeCompare(b.due_at||'9999'));
  body+=panel('Événements et échéances',records.length?records.map(itemRow).join(''):empty('Aucun événement enregistré.'))+
   panel('Nouvel événement','<form data-form="save-item">'+input('Événement','title','','text','required maxlength="200"')+projSelect()+
   '<input type="hidden" name="kind" value="event">'+input('Date et heure','due_at','','datetime-local','required')+
   area('Préparation et notes','body')+'<button class="primary">Enregistrer</button></form>')+
   panel('Calendriers externes','<div class="btnrow">'+ext('https://calendar.google.com/','Google Agenda')+
   ext('https://chatgpt.com/scheduled','Tâches ChatGPT')+'</div><p class="muted">La synchronisation des calendriers privés n’est pas encore activée.</p>');
 }
 else if(toolTab==='budget'){
  const expenses=items('expense'),income=items('income'),sum=xs=>xs.reduce((a,x)=>a+Number(x.details?.amount||0),0);
  const entries=[...expenses,...income];
  body+='<div class="stats"><div class="stat"><b>'+sum(expenses).toFixed(2)+' €</b><span>Dépenses saisies</span></div>'+
   '<div class="stat"><b>'+sum(income).toFixed(2)+' €</b><span>Revenus saisis</span></div>'+
   '<div class="stat"><b>'+(sum(income)-sum(expenses)).toFixed(2)+' €</b><span>Solde déclaré</span></div></div>';
  body+=panel('Suivi financier',entries.length?entries.map(x=>'<div class="item"><div><strong>'+H(x.title)+'</strong>'+
   '<span class="muted">'+H(projectName(x.project_id))+' · '+H(names[x.kind])+'</span></div>'+
   '<span>'+Number(x.details?.amount||0).toFixed(2)+' €</span></div>').join(''):empty('Aucun montant saisi.'));
  body+=panel('Déclarer un montant','<form data-form="save-item">'+input('Libellé','title','','text','required maxlength="200"')+projSelect()+
   choose('Type','kind',[['expense','Dépense'],['income','Revenu']],'expense')+
   input('Montant (€)','amount','','number','required min="0" step="0.01" max="1000000"')+
   '<button class="primary">Enregistrer</button></form>')+
   '<div class="hint">Données déclaratives uniquement. Aucun accès bancaire ni suivi réel des tokens des fournisseurs.</div>';
 }
 else if(toolTab==='memory'){
  const ds=items('decision');
  body+=panel('Historique des décisions',ds.length?ds.map(itemRow).join(''):empty('Aucune décision enregistrée.'))+
   panel('Ajouter une décision','<form data-form="save-item">'+input('Décision','title','','text','required maxlength="200"')+projSelect()+
   '<input type="hidden" name="kind" value="decision">'+area('Justification et conséquence','body','','required maxlength="30000"')+
   input('Source ou compte rendu','url','','url')+'<button class="primary">Enregistrer</button></form>');
 }
 else if(toolTab==='search'){
  const list=[...cache.projects.map(p=>({title:p.name,id:p.id,type:'project',description:'Projet'})),
   ...cache.items.map(x=>({title:x.title,id:x.id,type:'item',description:names[x.kind]+' · '+projectName(x.project_id)}))];
  const found=list.filter(x=>(x.title+' '+x.description).toLowerCase().includes(searchFilter.toLowerCase())).slice(0,100);
  body+=panel('Recherche universelle','<input id="tool-search" type="search" value="'+H(searchFilter)+'" placeholder="Projet, mission, document, décision…" aria-label="Recherche universelle">'+
   '<div id="tool-results">'+(found.length?found.map(x=>'<div class="item"><div><strong>'+H(x.title)+'</strong><span class="muted">'+H(x.description)+
   '</span></div>'+btn('Ouvrir',x.type==='project'?'open-project':'open-item',x.id)+'</div>').join(''):empty('Aucun résultat.'))+
   '</div><p class="muted">N’indexe pas les conversations privées des IA.</p>');
 }
 else if(toolTab==='backup'){
  body+=panel('Exporter votre compte','<p class="muted">Le fichier exporté contient des liens et informations privées. Conservez-le en lieu sûr.</p>'+
   '<div class="btnrow">'+btn('Exporter un JSON chiffré','export-encrypted')+btn('Exporter en clair','export-json')+'</div>')+
   panel('Importer mes projets historiques','<p class="muted">Import volontaire uniquement si les données de l’ancien CONTROL vous appartiennent. Aucune suppression automatique.</p>'+
   btn('Importer mon ancien CONTROL','import-legacy'));
 }
 return header('Tous les outils','Ressources, agenda, budgets, décisions, sauvegardes.')+body+'<div id="tool-editor"></div>';
}
function deployPage(){return header('Mettre mon site en ligne','Tutoriels GitHub Pages, IONOS, Vercel et autres hébergeurs.')+'<div id="deploy-root"></div>'}
function visiosPage(){return header('Visios et rendez-vous','Organiser les réunions d’équipe et les appels clients ou prospects.')+'<div id="visios-root"></div>'}
function commandPage(){return header('Commander Claude & Gemini','Suivre les missions et consolider leurs résultats, sans mélanger les projets.')+'<div id="command-root"></div>'}
function labPage(){return header('Laboratoire IA','Outils de production, de contrôle qualité et de comparaison des réponses.')+'<div id="lab-root"></div>'}
function catalogPage(){return header('Bibliothèques IA','Outils pratiques et frameworks, en complément des quatre formations IAgile.')+'<div id="catalog-root"></div>'}
function accountPage(){
 return header('Mon compte',authUser?.email||'Compte utilisateur')+
 panel('Connexion','<p>Adresse : <strong>'+H(authUser?.email||'')+'</strong></p>'+
 '<p class="muted">Identifiant : '+H(authUser?.id||'')+'</p><div class="btnrow">'+btn('Actualiser','refresh')+btn('Déconnexion','logout')+'</div>')+
 panel('Confidentialité','<p>Chaque projet est rattaché à son propriétaire via les règles d’accès RLS de la base de données.</p>'+
 '<p class="muted">Les liens vers les IA ne constituent pas une connexion API. Les droits Google ne sont pas accordés automatiquement par la connexion au compte.</p>')+
 panel('Données personnelles','<p class="muted">Sauvegarde des six collections privées. Privilégie le fichier chiffré : son mot de passe ne peut pas être récupéré. La restauration automatique de ces fichiers n’est pas encore disponible.</p>'+
 '<div class="cloud-backup-inspector"><label for="control-backup-file">Vérifier un fichier de sauvegarde de ce compte, sans envoi au serveur</label>'+
 '<input id="control-backup-file" type="file" accept=".json,application/json" aria-describedby="backup-preview">'+
 '<p id="backup-preview" role="status" aria-live="polite" class="muted">Sélectionnez un fichier JSON CONTROL (50 Mo maximum). Aucune donnée ne sera importée.</p></div>'+
 btn('Exporter une sauvegarde chiffrée','export-encrypted')+' '+btn('Exporter en clair (attention)','export-json')+' '+btn('Importer mon ancien espace','import-legacy')+
 (cloudConfig?.accountDeletionEnabled===true?'<div class="hint">Suppression définitive : le compte et ses données ne pourront pas être restaurés.</div>'+btn('Supprimer définitivement mon compte','delete-account','','danger'):'<p class="muted">La suppression complète d’un compte nécessite une procédure serveur vérifiée. Elle n’est pas encore activée.</p>'));
}

function itemPayload(form,existing=null){
 const kind=String(form.get('kind')||'').trim(),title=String(form.get('title')||'').trim(),url=String(form.get('url')||'').trim();
 if(!names[kind]||!title||title.length>200)throw Error('Nom ou type invalide.');
 if(url&&!safeURL(url))throw Error('URL HTTPS sans jeton nécessaire.');
 const project_id=String(form.get('project_id')||'').trim()||null;
 if(project_id&&!getProject(project_id))throw Error('Projet indisponible sur ce compte.');
 const body=String(form.get('body')||'');if(body.length>30000)throw Error('Description trop longue.');
 const details={...(existing?.details||{})};
 if(kind==='automation'){details.model=String(form.get('model')||'Non vérifié').slice(0,100);details.quota=String(form.get('quota')||'Non vérifié').slice(0,160);details.constraints=String(form.get('constraints')||'').slice(0,6000)}
 if(kind==='income'||kind==='expense'){const amount=Number(form.get('amount')??details.amount??0);if(!Number.isFinite(amount)||amount<0||amount>1000000)throw Error('Montant invalide.');details.amount=amount}
 return {owner_id:authUser.id,project_id,kind,title,url:url?safeURL(url):'',body,provider:String(form.get('provider')||'').slice(0,60),status:String(form.get('status')||'').slice(0,35),due_at:toISO(form.get('due_at')),details,updated_at:new Date().toISOString()};
}
// A completed request must never update an unrelated login's audit or interface.
function mutationSession(){
 const owner=authUser?.id,token=epoch;
 if(!owner)throw Error('Veuillez vous reconnecter.');
 return {owner,current:()=>authUser?.id===owner&&epoch===token};
}
async function audit(action,kind,id,owner=authUser?.id){
 if(!owner)return;
 try{await client.from('control_audit_events').insert({owner_id:owner,action,entity_type:kind,entity_id:id})}catch{/* best-effort client log only */}
}
async function saveItem(form,editing=''){
 const session=mutationSession();
 const old=editing?cache.items.find(i=>i.id===editing):null;
 if(editing&&!old)throw Error('Fiche introuvable : actualise les données.');
 const payload=itemPayload(form,old);
 if(old&&old.kind!==payload.kind)throw Error('Il faut créer un nouvel élément pour changer de type.');
 let q;
 if(old)q=await client.from('control_items').update(payload).eq('id',old.id).eq('owner_id',session.owner).eq('updated_at',old.updated_at).select('*').single();
 else q=await client.from('control_items').insert(payload).select('*').single();
 if(!session.current())return;
 if(q.error||!q.data)throw Error(old?'Conflit ou écriture refusée : actualise et recommence.':q.error?.message||'Enregistrement non confirmé.');
 if(typeof q.data.id!=='string'||!q.data.id||q.data.owner_id!==session.owner||(old&&q.data.id!==old.id))
  throw Error('Réponse du serveur non attribuée à votre compte ou à cet élément : actualisez sans recommencer l’écriture.');
 await audit(old?'item_updated':'item_created','item',q.data.id,session.owner);
 if(!session.current())return;
 if(await reload(true)===false&&session.current())throw Error('Écriture confirmée, mais synchronisation non vérifiée : actualisez sans répéter l’opération.');
 if(session.current())message('Enregistré dans votre compte privé.');
}
async function saveProject(form,editing=''){
 const session=mutationSession();
 const name=String(form.get('name')||'').trim(),description=String(form.get('description')||'').trim(),category=String(form.get('category')||'').trim();
 if(!name||name.length>140||description.length>6000||category.length>70)throw Error('Champs du projet invalides.');
 const payload={owner_id:session.owner,name,description,category,updated_at:new Date().toISOString()};
 const old=editing?getProject(editing):null;
 let q;
 if(editing&&!old)throw Error('Projet introuvable.');
 if(old)q=await client.from('control_projects').update(payload).eq('id',old.id).eq('owner_id',session.owner).eq('updated_at',old.updated_at).select('*').single();
 else q=await client.from('control_projects').insert(payload).select('*').single();
 if(!session.current())return;
 if(q.error||!q.data)throw Error(old?'Conflit de modification : actualise le projet.':q.error?.message||'Enregistrement non confirmé.');
 if(typeof q.data.id!=='string'||!q.data.id||q.data.owner_id!==session.owner||(old&&q.data.id!==old.id))
  throw Error('Réponse du serveur non attribuée à votre compte ou à ce projet : actualisez sans recommencer l’écriture.');
 await audit(old?'project_updated':'project_created','project',q.data.id,session.owner);
 if(!session.current())return;
 if(await reload(true)===false&&session.current())throw Error('Écriture confirmée, mais synchronisation non vérifiée : actualisez sans répéter l’opération.');
 if(session.current()){nav('project',q.data.id);message('Projet enregistré.');}
}
async function eraseItem(item){
 const session=mutationSession();
 if(!confirm('Supprimer cet élément ? Cette opération est irréversible.'))return;
 if(!session.current())return;
 const q=await client.from('control_items').delete().eq('id',item.id).eq('owner_id',session.owner).select('id,owner_id').single();
 if(!session.current())return;
 if(q.error||q.data?.id!==item.id||q.data?.owner_id!==session.owner)throw Error('Suppression non confirmée : actualise les données.');
 await audit('item_removed','item',item.id,session.owner);
 if(!session.current())return;
 if(await reload(true)===false&&session.current())throw Error('Écriture confirmée, mais synchronisation non vérifiée : actualisez sans répéter l’opération.');
 if(session.current())message('Élément supprimé.');
}
async function eraseProject(p){
 const session=mutationSession();
 if(prompt('Cette opération supprime ce projet et TOUS ses éléments. Pour confirmer, écrivez le nom exact : '+p.name)!==p.name)return;
 if(!session.current())return;
 const q=await client.from('control_projects').delete().eq('id',p.id).eq('owner_id',session.owner).select('id,owner_id').single();
 if(!session.current())return;
 if(q.error||q.data?.id!==p.id||q.data?.owner_id!==session.owner)throw Error('Suppression non confirmée : actualise les données.');
 await audit('project_removed','project',p.id,session.owner);
 if(!session.current())return;
 if(await reload(true)===false&&session.current())throw Error('Écriture confirmée, mais synchronisation non vérifiée : actualisez sans répéter l’opération.');
 if(session.current()){nav('projects');message('Projet supprimé.');}
}
async function markDone(item){
 const session=mutationSession();
 const q=await client.from('control_items').update({status:'done',updated_at:new Date().toISOString()}).eq('id',item.id).eq('owner_id',session.owner).eq('updated_at',item.updated_at).select('id,owner_id').single();
 if(!session.current())return;
 if(q.error||q.data?.id!==item.id||q.data?.owner_id!==session.owner)throw Error('Conflit ou identité de tâche non confirmée : actualise avant de modifier.');
 await audit('item_done','item',item.id,session.owner);
 if(!session.current())return;
 if(await reload(true)===false&&session.current())throw Error('Écriture confirmée, mais synchronisation non vérifiée : actualisez sans répéter l’opération.');
 if(session.current())message('Action terminée dans CONTROL.');
}
async function copyText(text){
 try{await navigator.clipboard.writeText(text);message('Copié. Ouvrez votre IA pour poursuivre.')}
 catch{message('Copie impossible sur cet appareil.',true)}
}
async function prepareFourMissions(){
 // One in-page batch at a time; cross-tab/server idempotency remains pending.
 if(prepareFourMissions.inFlight)throw Error('Une création de missions est déjà en cours.');
 prepareFourMissions.inFlight=true;
 try{
 const session=mutationSession();
 if(!cache.projects.length)throw Error('Créez d’abord un projet.');
 const selected=prompt('Nom exact du projet pour ces missions :',cache.projects[0].name);
 if(!session.current())return;
 const p=cache.projects.find(x=>x.name===selected&&x.owner_id===session.owner);
 if(!p)throw Error('Projet non trouvé dans ce compte.');
 const task=prompt('Quel travail faut-il répartir ?');if(!session.current()||!task?.trim())return;
 const plan=[['ChatGPT','Spécifications et critères de réussite'],['Claude','Analyse des risques et propositions UX'],['Codex','Implémentation isolée, tests et preuves'],['ChatGPT','Validation des livrables et synthèse']];
 // One server-side batch; verify all four receipts before reporting success.
 const rows=plan.map(([provider,title])=>({owner_id:session.owner,project_id:p.id,kind:'mission',title,provider,status:'todo',body:'Objectif : '+task+'\nMission : '+title+'\nAucune dépense ni action engageante sans autorisation.\nJustifier chaque résultat par des preuves.',updated_at:new Date().toISOString()}));
 if(!session.current())return;
 const q=await client.from('control_items').insert(rows).select('id,owner_id,project_id');
 if(!session.current())return;
 const ids=Array.isArray(q.data)?q.data.map(x=>x?.id):[];
 if(q.error||ids.length!==plan.length||new Set(ids).size!==plan.length||
    q.data.some(x=>typeof x?.id!=='string'||!x.id||x.owner_id!==session.owner||x.project_id!==p.id))
  throw Error('Création des quatre missions non confirmée : vérifier les missions avant toute nouvelle tentative.');
 if(await reload(true)===false&&session.current())throw Error('Écriture confirmée, mais synchronisation non vérifiée : actualisez sans répéter l’opération.');
 if(session.current())message('Quatre missions créées. Aucune IA déclenchée.');
 }finally{
  prepareFourMissions.inFlight=false;
 }
}

const encB64=x=>{let s='';for(const v of x)s+=String.fromCharCode(v);return btoa(s)};
const decB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function encKey(pass,salt){
 const root=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},root,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
// Exports must read the complete account; UI caches are intentionally capped.
// Stable id ordering, owner verification and duplicate detection fail closed
// on incomplete or inconsistent responses (including after a session switch).
// Never ask for an export encryption secret in a plain-text browser prompt.
function askBackupPassword(mode='encrypt'){
 return new Promise((resolve,reject)=>{
  const dialog=document.createElement('dialog');
  dialog.className='cloud-backup-dialog';
  dialog.innerHTML='<form method="dialog"><h2>'+(mode==='decrypt'?'Vérifier une sauvegarde chiffrée':'Protéger la sauvegarde')+'</h2>'+
   '<p>'+(mode==='decrypt'?'Saisissez le mot de passe de la sauvegarde. Rien n’est envoyé à CONTROL.':'Choisissez un mot de passe d’au moins 12 caractères. Sans celui-ci, le fichier ne pourra pas être déchiffré.')+'</p>'+
   '<label for="control-backup-secret">Mot de passe de chiffrement</label>'+
   '<input id="control-backup-secret" name="backupPassword" type="password" autocomplete="new-password" minlength="12" required>'+
   '<p class="muted" aria-live="polite" data-backup-error></p>'+
   '<div class="btnrow"><button type="button" data-cancel-backup>Annuler</button><button type="submit" class="primary">'+(mode==='decrypt'?'Vérifier le fichier':'Chiffrer la sauvegarde')+'</button></div></form>';
  const form=dialog.querySelector('form'),input=form.querySelector('input[type="password"]');
  let finished=false;
  const finish=value=>{
   if(finished)return;
   finished=true;input.value='';
   if(dialog.open)dialog.close();
   dialog.remove();resolve(value);
  };
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const password=input.value;
   if(password.length<12){form.querySelector('[data-backup-error]').textContent='Au moins 12 caractères sont requis.';return}
   finish(password);
  });
  form.querySelector('[data-cancel-backup]').addEventListener('click',()=>finish(null));
  dialog.addEventListener('cancel',event=>{event.preventDefault();finish(null)});
  try{
   if(typeof dialog.showModal!=='function')throw Error('Dialogue sécurisé non pris en charge.');
   document.body.appendChild(dialog);dialog.showModal();input.focus();
  }catch{
   dialog.remove();reject(Error('Impossible d’ouvrir la saisie masquée sur ce navigateur. Réessaie sur un navigateur récent.'));
  }
 });
}
async function completeCloudExport(session){
 const pageSize=400,maxPages=125;
 async function readAll(table){
  const rows=[],ids=new Set();
  for(let page=0;page<maxPages;page++){
   if(!session.current())return null;
   const start=page*pageSize;
   const q=await client.from(table).select('*').eq('owner_id',session.owner).order('id',{ascending:true}).range(start,start+pageSize-1);
   if(!session.current())return null;
   if(q.error||!Array.isArray(q.data))throw Error('Export incomplet : lecture des données refusée ('+table+').');
   for(const row of q.data){
    if(row?.owner_id!==session.owner||typeof row?.id!=='string'||!row.id||ids.has(row.id))
     throw Error('Export incomplet : propriétaire ou identifiant de donnée incohérent ('+table+').');
    ids.add(row.id);rows.push(row);
   }
   if(q.data.length<pageSize){
    // A paginated read may finish early after concurrent changes or a
    // misbehaving API. Never label such a partial payload a complete backup.
    const countResult=await client.from(table).select('id',{count:'exact',head:true}).eq('owner_id',session.owner);
    if(!session.current())return null;
    if(countResult.error||!Number.isSafeInteger(countResult.count)||countResult.count!==rows.length)
     throw Error('Export incomplet : nombre de lignes différent ou impossible à vérifier ('+table+'). Réessaie une fois les autres appareils synchronisés.');
    return rows;
   }
  }
  throw Error('Export interrompu : volume supérieur à '+(pageSize*maxPages)+' lignes pour '+table+'. Aucun fichier partiel produit.');
 }
 const projects=await readAll('control_projects');if(projects===null)return null;
 const items=await readAll('control_items');if(items===null)return null;
 const connections=await readAll('control_connections');if(connections===null)return null;
 const auditEvents=await readAll('control_audit_events');if(auditEvents===null)return null;
 const profile=await client.from('control_profiles').select('*').eq('user_id',session.owner).maybeSingle();
 if(!session.current())return null;
 if(profile.error||(profile.data&&profile.data.user_id!==session.owner))
  throw Error('Export incomplet : profil du compte non vérifié.');
 const pref=await client.from('control_preferences').select('*').eq('owner_id',session.owner).maybeSingle();
 if(!session.current())return null;
 if(pref.error||(pref.data&&pref.data.owner_id!==session.owner))
  throw Error('Export incomplet : préférences du compte non vérifiées.');
 // A late write on a second device may invalidate an earlier page count.
 // A second read catches collection-size drift before creating any file;
 // this is not a transactionally consistent backend snapshot.
 for(const [table,length] of [['control_projects',projects.length],['control_items',items.length],
  ['control_connections',connections.length],['control_audit_events',auditEvents.length]]){
  if(!session.current())return null;
  const check=await client.from(table).select('id',{count:'exact',head:true}).eq('owner_id',session.owner);
  if(!session.current())return null;
  if(check.error||!Number.isSafeInteger(check.count)||check.count!==length)
   throw Error('Export interrompu : données modifiées pendant la sauvegarde ('+table+'). Aucun fichier partiel produit.');
 }
 return {schema:'control-cloud-export-v1',exportedAt:new Date().toISOString(),accountId:session.owner,profile:profile.data||null,projects,items,preferences:pref.data||null,connections,auditEvents};
}
async function exportMyData(encrypted){
 const session=mutationSession();
 const data=await completeCloudExport(session);
 if(!data)return false;
 let content=data;
 if(encrypted){
  const password=await askBackupPassword();
  if(!session.current())return false;
  if(password===null)return false;if(password.length<12)throw Error('Mot de passe trop court.');
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await encKey(password,salt);
  if(!session.current())return false;
  const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(data)));
  content={schema:'control-cloud-encrypted-v1',salt:encB64(salt),iv:encB64(iv),content:encB64(new Uint8Array(bytes)),kdf:'PBKDF2-SHA256-200000'};
 }else if(!confirm('Exporter les données en clair ? Le fichier peut contenir des documents et liens privés.'))return;
 if(!session.current())return false;
 const blob=new Blob([JSON.stringify(content,null,2)],{type:'application/json'}),a=document.createElement('a'),url=URL.createObjectURL(blob);
 if(!session.current()){URL.revokeObjectURL(url);return false;}
 a.href=url;a.download='CONTROL-compte-'+new Date().toISOString().slice(0,10)+(encrypted?'-chiffre':'')+'.json';
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
 message('Export effectué. Conservez le fichier et son mot de passe en lieu sûr.');
}

// Local recovery preflight only: never write an inspected backup into Supabase.
// Keep the parsed rows out of the user-facing output and all application caches.
function validateCloudBackup(data,owner){
 if(!data||typeof data!=='object'||Array.isArray(data)||data.schema!=='control-cloud-export-v1')
  throw Error('Format de sauvegarde CONTROL non reconnu.');
 if(typeof owner!=='string'||!owner||data.accountId!==owner)
  throw Error('Ce fichier n’appartient pas au compte actuellement connecté.');
 if(typeof data.exportedAt!=='string'||!Number.isFinite(Date.parse(data.exportedAt)))
  throw Error('Date de sauvegarde absente ou invalide.');
 if(data.profile!==null&&(!data.profile||data.profile.user_id!==owner))
  throw Error('Profil de sauvegarde non attribué au compte connecté.');
 if(data.preferences!==null&&(!data.preferences||data.preferences.owner_id!==owner))
  throw Error('Préférences de sauvegarde non attribuées au compte connecté.');
 const collections=[['projects',50000],['items',50000],['connections',50000],['auditEvents',50000]];
 const counts={};const projectIds=new Set();
 for(const [name,max] of collections){
  const rows=data[name];
  if(!Array.isArray(rows)||rows.length>max)
   throw Error('Collection CONTROL invalide ou trop volumineuse : '+name+'.');
  const ids=new Set();
  for(const row of rows){
   if(!row||typeof row!=='object'||Array.isArray(row)||
      row.owner_id!==owner||typeof row.id!=='string'||!row.id||ids.has(row.id))
    throw Error('Propriétaire ou identifiant incohérent dans la sauvegarde : '+name+'.');
   ids.add(row.id);
  }
  counts[name]=rows.length;
  if(name==='projects')for(const row of rows)projectIds.add(row.id);
 }
 for(const row of data.items){
  if(row.project_id!==null&&row.project_id!==undefined&&!projectIds.has(row.project_id))
   throw Error('Élément rattaché à un projet absent de la sauvegarde.');
 }
 return {exportedAt:data.exportedAt,counts};
}
async function inspectCloudBackupPayload(envelope,owner,passwordProvider=()=>askBackupPassword('decrypt')){
 if(!envelope||typeof envelope!=='object'||Array.isArray(envelope))
  throw Error('Fichier de sauvegarde invalide.');
 if(envelope.schema==='control-cloud-export-v1')
  return validateCloudBackup(envelope,owner);
 if(envelope.schema!=='control-cloud-encrypted-v1'||envelope.kdf!=='PBKDF2-SHA256-200000'||
   typeof envelope.salt!=='string'||typeof envelope.iv!=='string'||typeof envelope.content!=='string')
  throw Error('Format de sauvegarde CONTROL non reconnu.');
 let salt,iv,cipher;
 try{
  if(envelope.salt.length>64||envelope.iv.length>64||envelope.content.length>70000000)throw Error();
  salt=decB64(envelope.salt);iv=decB64(envelope.iv);cipher=decB64(envelope.content);
  if(salt.length!==16||iv.length!==12||cipher.length<17||cipher.length>52000000)throw Error();
 }catch{throw Error('En-tête de sauvegarde chiffrée non valide.')}
 const password=await passwordProvider();
 if(password===null)return null;
 if(typeof password!=='string'||password.length<12)
  throw Error('Mot de passe de sauvegarde invalide.');
 let decrypted,payload;
 try{
  const key=await encKey(password,salt);
  decrypted=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv},key,cipher));
  payload=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decrypted));
 }catch{
  throw Error('Déchiffrement impossible : mot de passe incorrect ou fichier altéré.');
 }finally{if(decrypted)decrypted.fill(0)}
 // Authentication of the ciphertext succeeded: report a genuine account
 // mismatch separately from an incorrect password, without exposing content.
 return validateCloudBackup(payload,owner);
}
async function inspectCloudBackupFile(file){
 if(inspectCloudBackupFile.inFlight)throw Error('Une vérification de sauvegarde est déjà en cours.');
 const session=mutationSession(),output=byId('backup-preview');
 if(!output||page!=='account')return false;
 inspectCloudBackupFile.inFlight=true;
 try{
  output.textContent='Vérification locale de la sauvegarde…';
  if(!file||!Number.isSafeInteger(file.size)||file.size<2||file.size>50*1024*1024)
   throw Error('Le fichier JSON doit faire entre 2 octets et 50 Mo.');
  const contents=await file.text();
  if(!session.current())return false;
  let envelope;
  try{envelope=JSON.parse(contents)}catch{throw Error('Ce fichier ne contient pas de JSON valide.')}
  const summary=await inspectCloudBackupPayload(envelope,session.owner);
  if(!session.current()||page!=='account'||!output.isConnected)return false;
  if(summary===null){output.textContent='Vérification annulée. Aucune donnée importée.';return false}
  const counts=summary.counts;
  output.textContent='Sauvegarde vérifiée pour ce compte ('+new Date(summary.exportedAt).toLocaleString('fr-FR')+
   '). Projets : '+counts.projects+' · éléments : '+counts.items+
   ' · connexions : '+counts.connections+' · événements d’audit : '+counts.auditEvents+
   '. Aucune donnée importée. La restauration automatique reste indisponible.';
  return true;
 }catch(error){
  if(session.current()&&page==='account'&&output.isConnected)
   output.textContent='Vérification refusée : '+(error?.message||'fichier non reconnu')+' Aucune donnée importée.';
  return false;
 }finally{inspectCloudBackupFile.inFlight=false}
}
async function importLegacy(){
 // Guard against concurrent imports in the same browser tab. Cross-device
 // idempotency requires backend authorization and remains unverified.
 if(importLegacy.inFlight)throw Error('Une importation est déjà en cours.');
 importLegacy.inFlight=true;
 try{
 const session=mutationSession();
 if(cache.preferences?.settings?.legacyImportedAt)throw Error('Une migration a déjà été effectuée pour ce compte.');
 let local={};try{local=JSON.parse(localStorage.getItem('control-hub-v2')||'{}')}catch{}
 if(!local||typeof local!=='object'||!Object.keys(local).length)throw Error('Aucune donnée de l’ancien CONTROL sur cet appareil. Utilisez le navigateur contenant vos anciens projets.');
 if(!confirm('CONFIRMATION DE PROPRIÉTÉ : ces projets et les liens privés de l’ancien CONTROL doivent vous appartenir. Les importer dans ce compte les rend accessibles uniquement à ce compte. Continuer ?'))return;
 if(prompt('Pour confirmer le transfert, tapez IMPORTER')!=='IMPORTER')return;
 if(!session.current())return false;
 let baseline=[],catalog=[];
 try{const [a,b]=await Promise.all([fetch('./data/projects.json',{cache:'no-store'}),fetch('./data/catalog.json',{cache:'no-store'})]);if(a.ok)baseline=(await a.json()).projects||[];if(b.ok)catalog=(await b.json()).projects||[]}catch{}
 if(!session.current())return false;
 let personal=[...baseline,...catalog,...(Array.isArray(local.custom)?local.custom:[])];
 // Include any locally-known project keys even when original catalog is unavailable.
 const known=new Set(personal.map(x=>x.id));
 for(const k of Object.keys(local))if(k!=='custom'&&typeof local[k]==='object'&&!known.has(k)){personal.push({id:k,name:k});known.add(k)}
 personal=personal.filter(x=>x?.id&&x?.name).slice(0,70);
 if(!personal.length)throw Error('Aucun ancien projet récupérable.');
 let done=0,added=0;
 for(const p of personal){
  if(!session.current())return false;
  let row=cache.projects.find(x=>x.name===p.name&&x.owner_id===session.owner);
  if(!row){
   const r=await client.from('control_projects').insert({owner_id:session.owner,name:String(p.name).slice(0,140),description:String(p.description||p.tagline||p.summary||'').slice(0,6000),category:String(p.category||'').slice(0,70)}).select('*').single();
   if(!session.current())return false;
   if(r.error||!r.data||r.data.owner_id!==session.owner)throw Error('Migration partielle (projets) : '+(r.error?.message||'réponse incohérente.'));
   row=r.data;cache.projects.push(row);done++;
  }
  const legacy=local[p.id]||{};
  const suggestions=[];
  const add=(kind,title,url='',body='',provider='')=>{if(suggestions.length<100&&String(title||'').trim()&&(!url||safeURL(url)))suggestions.push({owner_id:session.owner,project_id:row.id,kind,title:String(title).slice(0,200),url:url?safeURL(url):'',body:String(body).slice(0,30000),provider:String(provider).slice(0,60)})};
  if(legacy.projectUrl)add('ai_space','Projet ChatGPT',legacy.projectUrl,'','ChatGPT');
  for(const [ai,url] of Object.entries(legacy.spaces||{}))add('ai_space','Espace '+ai,url,'',ai);
  for(const x of legacy.links||[])add('resource',x.label||'Ressource',x.url);
  for(const x of legacy.chats||[])add('conversation',x.title||'Conversation',x.url,'',x.ai||'ChatGPT');
  for(const [ai,v] of Object.entries(legacy.reports||{}))if(v?.text)add('report','Bilan '+ai,'',v.text,ai);
  if(legacy.memo)add('note','Consignes du projet','',legacy.memo);
  for(const i of suggestions){
   if(!session.current())return false;
   if(cache.items.some(x=>x.project_id===row.id&&x.kind===i.kind&&x.title===i.title&&x.url===i.url))continue;
   const q=await client.from('control_items').insert(i).select('id').single();
   if(!session.current())return false;
   if(q.error||!q.data?.id)throw Error('Migration partielle (ressources) : '+(q.error?.message||'réponse vide.'));
   cache.items.push({...i,id:q.data.id});added++;
  }
 }
 if(!session.current())return false;
 const settings={...(cache.preferences?.settings||{}),legacyImportedAt:new Date().toISOString()};
 const r=await client.from('control_preferences').upsert({owner_id:session.owner,settings,updated_at:new Date().toISOString()},{onConflict:'owner_id'});
 if(!session.current())return false;
 if(r.error)throw Error('Migration de projets réalisée, mais marqueur final refusé : '+r.error.message);
 if(await reload(true)===false&&session.current())throw Error('Migration enregistrée, mais synchronisation non vérifiée : actualisez avant de réimporter.');
 if(!session.current())return false;
 nav('projects');message(done+' projets et '+added+' éléments historiques transférés.');
 }finally{
  importLegacy.inFlight=false;
 }
}

async function action(button){
 const type=button.dataset.action,id=button.dataset.id||'';
 switch(type){
  case 'projects':nav('projects');return;
  case 'lab':nav('lab',id||'');return;
  case 'visios':nav('visios',id||'');return;
  case 'command':nav('command',id||'');return;
  case 'projects-more':cloudProjectsAll=!cloudProjectsAll;render();return;
  case 'inbox':nav('inbox');return;
  case 'catalog':nav('catalog',id||'');return;
  case 'deploy':nav('deploy',id||'');return;
  case 'tools':toolTab=id||'lab';nav('tools');return;
  case 'tool-tab':toolTab=id;searchFilter='';render();return;
  case 'open-project':if(id&&!getProject(id))throw Error('Projet introuvable.');nav('project',id,'ai_space');return;
  case 'project-tab':tab=id;render();return;
  case 'toggle-project-form':{
   const el=byId('new-project');if(!el)return;
   el.hidden=!el.hidden;button.setAttribute('aria-expanded',String(!el.hidden));
   if(!el.hidden){el.scrollIntoView?.({behavior:'smooth',block:'start'});el.querySelector('input[name="name"]')?.focus({preventScroll:true})}
   return;
  }
  case 'toggle-item-form':{
   const el=byId('new-item');if(!el)return;
   el.hidden=!el.hidden;button.setAttribute('aria-expanded',String(!el.hidden));
   if(!el.hidden){el.scrollIntoView?.({behavior:'smooth',block:'start'});el.querySelector('input[name="title"]')?.focus({preventScroll:true})}
   return;
  }
  case 'edit-project':{
   const p=getProject(id);if(!p)throw Error('Projet introuvable.');
   const el=byId('project-editor');el.hidden=false;
   el.innerHTML='<div class="row"><h2>Modifier le projet</h2>'+btn('Fermer','close-editor')+'</div>'+
     '<form data-form="save-project" data-record="'+H(p.id)+'">'+input('Nom','name',p.name,'text','required maxlength="140"')+
     input('Catégorie','category',p.category||'','text','maxlength="70"')+
     area('Description','description',p.description||'','maxlength="6000"')+
     '<div class="btnrow"><button class="primary">Enregistrer</button>'+btn('Supprimer définitivement le projet','delete-project',p.id,'danger')+'</div></form>';
   el.scrollIntoView({behavior:'smooth',block:'nearest'});return
  }
  case 'close-editor':{const el=byId('project-editor')||byId('edit-slot')||byId('tool-editor');if(el){el.hidden=true;el.innerHTML=''}return}
  case 'delete-project':{const p=getProject(id);if(p)await eraseProject(p);return}
  case 'delete-item':{const x=cache.items.find(i=>i.id===id);if(x)await eraseItem(x);return}
  case 'mark-done':{const x=cache.items.find(i=>i.id===id);if(x)await markDone(x);return}
  case 'open-item':{
   const x=cache.items.find(i=>i.id===id);if(!x)return;
   if(x.project_id)nav('project',x.project_id,x.kind);else if(x.kind==='mission')nav('missions');else if(x.kind==='automation')nav('automations');else nav('tools');
   await action({dataset:{action:'edit-item',id:x.id}});return;
  }
  case 'edit-item':{
   const x=cache.items.find(i=>i.id===id);if(!x)throw Error('Cet élément a été supprimé. Actualisez.');
   let el=byId('project-editor')||byId('edit-slot')||byId('tool-editor');
   if(!el){el=document.createElement('section');el.id='tool-editor';byId('page').appendChild(el)}
   el.hidden=false;el.innerHTML='<section class="surface"><div class="row"><h2>Modifier · '+H(x.title)+'</h2>'+btn('Fermer','close-editor')+'</div>'+itemForm(x.kind,x.project_id,x)+'</section>';
   el.scrollIntoView({behavior:'smooth',block:'nearest'});return;
  }
  case 'copy-mission':{
   const x=cache.items.find(i=>i.id===id);if(!x)return;
   await copyText('MISSION — '+projectName(x.project_id)+'\nIA : '+x.provider+'\n'+x.title+'\n\n'+x.body+
     '\n\nSignale les risques, évite les dépenses sans autorisation et fournis des preuves réelles des changements effectués.');
   return;
  }
  case 'copy-context':{
   const project=byId('manager-form')?.elements?.project?.value||'';
   await copyText('DOSSIER DE CONTEXTE CONTROL\n'+managerAnswer('Où en est le projet, et quelles sont les prochaines étapes ?',project)+
     '\n\nVérifie les résultats à leur source ; ne prétends pas accéder à des services privés non reliés.');
   return;
  }
  case 'mission-template':await prepareFourMissions();return;
  case 'refresh':await reload();return;
  case 'account':nav('account');return;
  case 'logout':{
   const session=mutationSession();
   if(!confirm('Se déconnecter de cet appareil ?'))return;
   if(!session.current())return false;
   const r=await client.auth.signOut({scope:'local'});
   if(!session.current())return false;
   if(r.error)throw Error(r.error.message);
   verificationSeq++;epoch++;authUser=null;cache={projects:[],items:[],preferences:null};byId('page').innerHTML='';
   window.CONTROL_HELP?.reset();visible('auth');message('Déconnecté de cet appareil.');return;
  }
  case 'export-json':await exportMyData(false);return;
  case 'export-encrypted':await exportMyData(true);return;
  case 'import-legacy':await importLegacy();return;
  case 'delete-account':{
   if(cloudConfig?.accountDeletionEnabled!==true)throw Error('Suppression de compte non activée.');
   const session=mutationSession();
   if(prompt('Pour supprimer définitivement votre compte et ses données, écrivez : SUPPRIMER MON COMPTE')!=='SUPPRIMER MON COMPTE')return;
   if(!confirm('Dernière confirmation : supprimer ce compte et tous ses projets de manière irréversible ?'))return;
   if(!session.current())return false;
   const r=await client.functions.invoke('control-delete-account',{body:{confirmation:'SUPPRIMER MON COMPTE'}});
   if(!session.current())return false;
   if(r.error||r.data?.deleted!==true)throw Error('Suppression non confirmée par le serveur. Aucune réussite ne peut être annoncée.');
   const signedOut=await client.auth.signOut({scope:'local'});
   if(!session.current())return false;
   if(signedOut.error)throw Error('Suppression confirmée par le serveur, mais déconnexion locale non confirmée : '+signedOut.error.message);
   verificationSeq++;epoch++;authUser=null;cache={projects:[],items:[],preferences:null};byId('page').innerHTML='';visible('auth');message('Compte et données supprimés par le serveur.');return;
  }
  default:return;
 }
}
function wireEvents(){
 document.addEventListener('click',async e=>{
  const navButton=e.target.closest?.('[data-page]');if(navButton){nav(navButton.dataset.page);return}
  const button=e.target.closest?.('[data-action]');if(!button||!authUser)return;
  e.preventDefault();if(waiting&&button.dataset.action!=='close-editor')return;
  try{button.disabled=true;await action(button)}catch(err){message(err?.message||'Action indisponible.',true)}finally{button.disabled=false}
 });
 document.addEventListener('submit',async e=>{
  if(e.target?.id==='email-form'){
   e.preventDefault();if(!client||!cloudConfig||!safeClientConfig(cloudConfig)){byId('auth-message').textContent='Connexion indisponible : CONTROL Cloud n’est pas ouvert.';return;}const b=e.target.querySelector('button'),email=String(new FormData(e.target).get('email')||'').trim().toLowerCase();if(!email)return;
   b.disabled=true;try{const res=await client.auth.signInWithOtp({email,options:{emailRedirectTo:currentURL(),shouldCreateUser:cloudConfig?.allowRegistration===true}});if(res.error)throw res.error;byId('auth-message').innerHTML='<p class="notice-ok">Vérifiez votre boîte mail. Un lien de connexion a été demandé. Si l’adresse est autorisée, vous le recevrez prochainement.</p>'}
   catch(err){byId('auth-message').textContent='Demande refusée : '+(err?.message||'réessayez plus tard.')}
   finally{b.disabled=false}
   return;
  }
  if(!authUser)return;
  if(e.target?.id==='manager-form'){
   e.preventDefault();const fd=new FormData(e.target),question=String(fd.get('question')||'').trim(),p=String(fd.get('project')||'');
   if(!question)return;byId('manager-output').innerHTML='<div class="message">'+H('Question : '+question+'\n\n'+managerAnswer(question,p))+'</div>';return;
  }
  if(e.target?.id==='project-form'||e.target?.dataset?.form==='save-project'||e.target?.dataset?.form==='save-item'){
   e.preventDefault();if(waiting)return;const submit=e.target.querySelector('button[type="submit"],button.primary');submit.disabled=true;
   try{const fd=new FormData(e.target);if(e.target.id==='project-form'||e.target.dataset.form==='save-project')await saveProject(fd,e.target.dataset.record||'');else await saveItem(fd,e.target.dataset.record||'')}
   catch(err){message(err?.message||'Enregistrement impossible.',true)}
   finally{submit.disabled=false}return;
  }
 });
 document.addEventListener('change',async e=>{
  if(e.target?.id!=='control-backup-file'||!authUser)return;
  const input=e.target,file=input.files?.[0];
  input.value='';
  if(!file)return;
  try{input.disabled=true;await inspectCloudBackupFile(file)}
  catch(err){const out=byId('backup-preview');if(out)out.textContent='Vérification impossible : '+(err?.message||'fichier refusé')}
  finally{if(input.isConnected)input.disabled=false}
 });
 document.addEventListener('input',e=>{
  if(e.target?.id==='project-search'){
   const query=e.target.value.toLowerCase();const filtered=cache.projects.filter(p=>(p.name+' '+p.category).toLowerCase().includes(query)).sort((a,b)=>(b.updated_at||'').localeCompare(a.updated_at||''));byId('project-list').innerHTML=(query||cloudProjectsAll?filtered:filtered.slice(0,6)).map(projectCard).join('')||empty('Aucun projet trouvé.');
  }
  if(e.target?.id==='tool-search'){
   searchFilter=e.target.value;const pos=e.target.selectionStart;render();const box=byId('tool-search');box?.focus();try{box?.setSelectionRange(pos,pos)}catch{}
  }
 });
 byId('refresh').onclick=()=>authUser&&reload();
 byId('account').onclick=()=>authUser&&nav('account');
 byId('google-login').onclick=async()=>{if(!client||cloudConfig?.allowGoogleLogin!==true)return;const b=byId('google-login');b.disabled=true;
  try{const r=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:currentURL(),scopes:'openid email profile'}});if(r.error)throw r.error;}
  catch(e){byId('auth-message').textContent='Connexion Google indisponible : '+(e?.message||'configuration à vérifier.');b.disabled=false}
 };
}
function currentURL(){return location.origin+location.pathname}
window.CONTROL_HELP?.setAdapter({
 mode:'cloud',
 isAuthenticated:()=>!!authUser,
 navigate:(screen,route)=>{
  if(!authUser)return false;
  if(screen==='tools'){toolTab=route==='backup'?'backup':route==='budget'?'budget':route==='library'?'library':'search';nav('tools');return true}
  if(screen==='activity'){return false}
  if(['projects','inbox','missions','automations','manager','lab','catalog','deploy','visios','account'].includes(screen)){nav(screen);return true}
  return false;
 },
 getSummary:()=>authUser?{projects:cache.projects.length,current:page==='project'?getProject(picked)?.name:'',openActions:cache.items.filter(x=>x.kind==='task'&&x.status!=='done').length,missions:cache.items.filter(x=>x.kind==='mission').length}:null
});
window.CONTROL_NAVIGATION?.setAdapter({
 mode:'cloud',
 getActiveProject:()=>page==='project'?getProject(picked):null,
 getProjects:()=>cache.projects,
 isAvailable:()=>!!authUser,
 navigate:destination=>{
  if(!authUser)return false;
  if(destination.startsWith('project-open:')){
   const id=destination.slice('project-open:'.length);
   if(!id||!getProject(id))return false;
   nav('project',id,'ai_space');return true;
  }
  if(destination.startsWith('project-tab:')){
   const section=destination.slice('project-tab:'.length);
   if(page!=='project'||!getProject(picked)||
    !['ai_space','conversation','task','resource','mission','automation','report','decision','note','event','expense','income'].includes(section))return false;
   tab=section;render();return true;
  }
  if(destination.startsWith('tools:')){toolTab=destination.slice(6);nav('tools');return true}
  if(['account','projects','inbox','manager','tools','missions','automations','lab','command','catalog','deploy','visios'].includes(destination)){nav(destination);return true}
  return false;
 }
});
wireEvents();
boot();
