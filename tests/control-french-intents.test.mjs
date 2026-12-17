import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const w={};new Function('window',readFileSync(new URL('../assets/control-operator-core.js',import.meta.url),'utf8'))(w);
const data={projects:[{id:'atlas',name:'Atlas'},{id:'nova',name:'Nova'}],
 actions:[{id:'a',title:'Relire devis',project:'atlas',status:'todo'},{id:'b',title:'Privé Nova',project:'nova',status:'todo'}],
 events:[{id:'e',project:'atlas',title:'Point client',date:'2030-10-10T12:00'}]};
const groups={
 create_action:['Crée une tâche Tester pour Atlas','Ajoute une action Tester pour Atlas !','Créer une tâche Tester pour Atlas.','Note une tâche Tester pour Atlas','Ajoute une tâche Tester pour Atlas,','Atlas : crée une tâche Tester'],
 create_event:['Programme un rendez-vous Point pour Atlas','Planifier une réunion Point pour Atlas.','Crée un événement Point pour Atlas !'],
 complete_action:['Termine la tâche Relire devis pour Atlas','Marque la tâche Relire devis comme terminée pour Atlas.'],
 update_event:['Déplace le rendez-vous Point client pour Atlas','Décale le rdv Point client pour Atlas.'],
 delete_event:['Annule le rendez-vous Point client pour Atlas','Supprime le rdv Point client pour Atlas.'],
 read:['Mes tâches pour Atlas ?','Atlas : mes actions','Mes priorités pour Atlas','Le planning Atlas','Mon agenda Atlas','Les missions Atlas','Où en est Atlas ?'],
 help:['Ne crée pas de tâche Tester pour Atlas','Ne crée jamais de tâche Tester pour Atlas','Ne crée plus de tâche Tester pour Atlas','Ne pas créer de tâche Tester pour Atlas','Surtout pas de tâche à créer pour Atlas','Je ne veux pas créer une tâche Tester pour Atlas','Comment ajouter une tâche pour Atlas ?','Comment puis-je créer une tâche pour Atlas ?','Explique-moi comment créer une tâche pour Atlas','Simule la création sans ajouter de tâche pour Atlas','Sans supprimer le rendez-vous Point client pour Atlas','Ne termine surtout pas la tâche Relire devis pour Atlas','Supprime toutes les tâches pour Atlas','Crée une tâche Tester pour Atlas, puis Nova.','Crée une tâche Tester pour Atlas et supprime le rdv','Crée une tâche et un rdv pour Atlas','Crée une tâche Tester','Envoie mes tâches à Gemini','Annule et déplace le rdv Point client pour Atlas','Ne reprogramme jamais le rdv Point client pour Atlas']
};
for(const [kind,phrases] of Object.entries(groups))for(const phrase of phrases)test('FR '+kind+' · '+phrase,()=>{
 const result=w.CONTROL_OPERATOR_CORE.interpret(phrase,data);
 assert.equal(result.action?.type||result.kind,kind);
 if(result.action)assert.equal(result.action.projectId,'atlas');
 assert.ok(!result.text.includes('Privé Nova'));
 if(kind==='create_action')assert.equal(result.action.title,'Tester');
});
test('projet différent avec ponctuation',()=>assert.equal(w.CONTROL_OPERATOR_CORE.interpret('Crée une tâche Tester pour Nova.',data,'atlas').kind,'help'));
