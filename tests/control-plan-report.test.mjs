import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../assets/command-center.js',import.meta.url),'utf8');
const [state,report,controls]=new Function(src.slice(src.indexOf('function missionPlanState('),src.indexOf('function missionStepAllowed('))+';return [missionPlanState,missionPlanReport,missionPlanControls]')();
const fixture=()=>[4,3,2,1].map(n=>({planId:'p',project:'a',id:String(n),planStep:n,title:'Phase '+n,provider:'IA',status:'done',result:'Texte '+n,evidence:'Pièce '+n,evidenceApproved:true,instruction:'privé'}));
test('Bilan ordonné, sans consignes ni mission extérieure',()=>{
 const rows=fixture(),before=JSON.stringify(rows);
 const plan=state([...rows,{planId:'q',result:'privé'}],'p');
 const body=report(plan,'Essai');
 assert.match(body,/4 \/ 4 étapes validées[\s\S]*Texte 1[\s\S]*Pièce 4/);
 assert.doesNotMatch(body,/privé/);
 assert.doesNotMatch(controls(plan,0,rows),/data-plan-next/);
 assert.equal(JSON.stringify(rows),before);
});
test('Échec et preuve non confirmée interrompent la validation',()=>{
 const rows=fixture();rows[2].status='error';
 assert.match(report(state(rows,'p'),'A'),/Examiner le blocage · étape 2[\s\S]*Blocage\nTexte 2[\s\S]*En attente/);
 rows[2].status='done';rows[2].evidenceApproved=false;
 assert.match(report(state(rows,'p'),'A'),/1 \/ 4 étapes validées[\s\S]*Validation incomplète/);
});
test('Aucun export ou raccourci ambigu',()=>{
 const rows=fixture();
 assert.equal(controls(state(rows,'p'),0,[...rows,{id:'1'}]),'');
 rows[1].project='b';
 for(const list of [rows,rows.slice(1)]){const p=state(list,'p');assert.equal(report(p,'A'),'');assert.equal(controls(p,0,list),'')}
});

const [phase,match]=new Function(src.slice(src.indexOf('function planQueueState('),src.indexOf('function missionPlanControls('))+';return [planQueueState,planQueueMatch]')();
test('Le filtre suit la première étape non validée',()=>{
 const rows=fixture(),status=()=>phase(state(rows,'p'));
 assert.equal(status(),'complete');
 rows[0].status='error';assert.equal(status(),'blocked');
 rows[2].status='review';assert.equal(status(),'review');
 rows[2].status='doing';assert.equal(status(),'active');
 rows[2].status='done';rows[2].evidenceApproved=false;assert.equal(status(),'review');
 assert.equal(phase(state(rows.slice(1),'p')),'invalid');
});
test('Recherche du plan sur les champs visibles, sans consulter les consignes',()=>{
 const p=state(fixture(),'p');
 assert.ok(match(p,'complete','IA  ETE phase','Été'));
 assert.ok(!match(p,'review','phase','Été'));
 assert.ok(!match(p,'','privé','Été'));
});

const draftFor=new Function(src.slice(src.indexOf('function missionEditDraft('),src.indexOf('function missions('))+';return missionEditDraft')();
test('Un brouillon de suivi exclut le consentement et les champs étrangers',()=>{
 const m=fixture()[0],fields={status:{value:m.status},result:{value:m.result},evidence:{value:m.evidence},evidenceApproved:{checked:true}};
 assert.equal(draftFor(m,fields),null);
 fields.result.value='Texte en cours';
 assert.deepEqual(draftFor(m,fields),{status:'done',result:'Texte en cours',evidence:m.evidence});
 assert.equal(draftFor({...m,planId:''},fields).evidence,'');
});

const helpers=src.slice(src.indexOf('function missionLookup('),src.indexOf('function missionEditDraft('));
test('Index des missions : identifiants absents ou ambigus exclus',()=>{
 const lookup=new Function(helpers+';return missionLookup')();
 const m={id:'__proto__'};
 const get=lookup([m,{id:''},{id:'a'},{id:'a'},{id:'a'}]);
 assert.equal(get(m.id),m);
 for(const key of ['a','','inconnue',undefined])assert.equal(get(key),null);
});
test('Alerte de départ uniquement pour les suivis en attente de la vue active',()=>{
 const listeners=new Set();
 const win={location:{href:'https://test.invalid/#/control/missions'},addEventListener:(type,f)=>{if(type==='beforeunload')listeners.add(f)},removeEventListener:(type,f)=>listeners.delete(f)};
 let notify,observing=false;
 class Observer{
  constructor(f){notify=f}
  observe(){observing=true}
  disconnect(){observing=false}
 }
 const panel={isConnected:true};
 const toggle=new Function('window','MutationObserver',helpers+';return missionDraftGuard')(win,Observer)({},panel);
 const blocked=()=>{let prevented=false;for(const f of listeners)f({preventDefault(){prevented=true}});return prevented};
 assert.equal(blocked(),false);
 toggle(true);toggle(true);notify();
 assert.equal(listeners.size,1);assert.equal(blocked(),true);
 toggle(false);assert.equal(blocked(),false);assert.equal(observing,false);
 toggle(true);panel.isConnected=false;
 assert.equal(blocked(),false);notify();
 assert.equal(listeners.size,0);assert.equal(observing,false);
});
test('Navigation interne : refus, destination obsolète, puis départ confirmé',()=>{
 const source='https://test.invalid/#/control/missions?project=demo',target='https://test.invalid/#/control/manager';
 const events=new Map(),location={href:source};
 let consent=false,asked=0,stopped=0;
 const history={state:{page:1},replaceState(state,title,url){assert.equal(state,this.state);location.href=url}};
 const win={location,history,confirm(){asked++;return consent},
  addEventListener(type,fn,capture){if(type==='hashchange')assert.equal(capture,true);events.set(type,fn)},
  removeEventListener(type,fn,capture){assert.equal(events.get(type),fn);if(type==='hashchange')assert.equal(capture,true);events.delete(type)}};
 class Observer{observe(){}disconnect(){}}
 const toggle=new Function('window','MutationObserver',helpers+';return missionDraftGuard')(win,Observer)({},{isConnected:true});
 toggle(true);
 const go=newURL=>events.get('hashchange')({newURL,stopImmediatePropagation(){stopped++}});
 location.href=target;
 go(target+'-old');assert.equal(asked,0);assert.equal(location.href,target);
 go(target);assert.equal(asked,1);assert.equal(location.href,source);assert.equal(events.size,2);
 go(source);assert.equal(asked,2);assert.equal(stopped,3);
 consent=true;location.href=target;go(target);
 assert.equal(asked,3);assert.equal(stopped,3);assert.equal(location.href,target);assert.equal(events.size,0);
});
test('Création préremplie : chaque champ modifié active la protection, revenir à sa valeur la désactive',()=>{
 const changed=new Function(helpers+';return missionCreationChanged')();
 const initial=new Map(Object.entries({title:'Objectif A',instruction:'Faire le bilan',files:'',project:'p',provider:'Claude'}));
 const current=new Map(initial);
 assert.equal(changed(initial,current),false);
 for(const [key,value] of initial){
  current.set(key,value+' bis');assert.equal(changed(initial,current),true,key);
  current.set(key,value);assert.equal(changed(initial,current),false,key);
 }
 current.set('consent','oui');assert.equal(changed(initial,current),false);
});
