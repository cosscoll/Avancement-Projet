# CONTROL — Cahier des charges TPE : priorités entrepreneur
_Mise à jour : 22 décembre 2026 · version de travail 1.83 · ciblage indépendants et équipes de 2 à 10 personnes_

## CONTROL 88 — Reprise des brouillons de suivi · 22 décembre 2026

- [x] La vue Missions conserve en mémoire les changements de statut, résultats et preuves en cours de rédaction pour chaque mission. Fermer puis reprendre le suivi ne rétablit aucune approbation du brouillon.
- [x] Enregistrer un suivi conserve les autres brouillons et les champs de création. Un abandon explicite demande confirmation.
- [x] [V183 publiée le 21 décembre](https://github.com/cosscoll/Avancement-Projet/commit/c7eea9e539392c90e1229ea05be275a0522ccee3) · [965 tests Node](https://github.com/cosscoll/Avancement-Projet/actions/runs/50833780017) · [Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/50833780016) · [Recette publique](https://github.com/cosscoll/Avancement-Projet/actions/runs/50833887943)
- [ ] Rétablir la lecture SQL et vérifier deux comptes dédiés avant toute ouverture du Cloud.

Les brouillons sont perdus en quittant ou en rechargeant la vue. Au 22 décembre, Supabase signale une mise en veille et la lecture SQL échoue encore.

## CONTROL 87 — Recherche et suivi des plans multi-IA · 21 décembre 2026

- [x] Dans Missions, les plans sont filtrables par état de la première étape non validée. La recherche combine projet, titre et IA sans tenir compte des accents.
- [x] Voir les 4 missions isole les étapes du plan sans modifier le brouillon. Réinitialiser réaffiche toutes les missions.
- [x] La V182 rétablit les six limites de saisie passées à 181 caractères en V181 et renouvelle le cache.
- [x] [V182](https://github.com/cosscoll/Avancement-Projet/commit/95459e16311294f60981f54764497992a54ead0a) · [964 tests Node](https://github.com/cosscoll/Avancement-Projet/actions/runs/50818265794) · [Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/50818265856) · [Recette publique](https://github.com/cosscoll/Avancement-Projet/actions/runs/50818381755)
- [ ] Vérifier la disponibilité SQL puis tester avec deux comptes dédiés avant toute ouverture du Cloud.

Supabase signale encore la mise en veille et la lecture SQL échoue. Les connexions publiques restent fermées.

## CONTROL 86 — Bilan des plans multi-IA et reprise du travail · 21 décembre 2026

- [x] Dans Missions, chaque plan de quatre étapes présente un bilan à la demande avec les résultats, blocages, preuves déclarées et validations manuelles. Le téléchargement local au format texte reprend le bilan affiché sans inclure les consignes.
- [x] Le bouton de reprise sélectionne la première étape non validée. Les filtres sont réinitialisés seulement si nécessaire. Les plans incomplets, les projets mélangés et les identifiants ambigus ne proposent ni export ni raccourci.
- [x] [V180](https://github.com/cosscoll/Avancement-Projet/commit/fd2b54814b0365f8805a6d3aa5d5e81188f28232) · [962 tests Node](https://github.com/cosscoll/Avancement-Projet/actions/runs/50815459997) · [Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/50815459965) · [Recette publique](https://github.com/cosscoll/Avancement-Projet/actions/runs/50815583218)
- [ ] Vérifier la disponibilité SQL puis tester avec deux comptes dédiés avant toute ouverture du Cloud.

Le bilan repose sur les déclarations locales. Aucun appel fournisseur. Supabase signale encore la mise en veille et la lecture SQL échoue. Les connexions publiques restent fermées.

## CONTROL 85 — Disponibilité de la base et reprise des lectures · 21 décembre 2026

- [x] Les écrans Équipe et Cloud distinguent le statut administratif et la disponibilité de la base. Dernière lecture réussie le 17 décembre. Aucune des huit conditions ne reste attestée au 21 décembre.
- [x] Après 20 secondes sans lecture complète, la dernière copie reste affichée et une nouvelle tentative est possible. La réponse tardive ne remplace pas une copie plus récente.
- [x] Contrôle du refus de connexion si le diagnostic indique une lecture indisponible, même lorsque les indicateurs déclaratifs sont tous positifs.
- [x] [V179](https://github.com/cosscoll/Avancement-Projet/commit/58551fad912beb863c4a0226699e66b3f1812476) · [959 tests Node](https://github.com/cosscoll/Avancement-Projet/actions/runs/50772246263) · [187 tests Cloud](https://github.com/cosscoll/Avancement-Projet/actions/runs/50772246213) · [Recette publique](https://github.com/cosscoll/Avancement-Projet/actions/runs/50772344641)
- [ ] Vérifier le réveil de la base, relancer le contrôle SQL de structure puis les tests avec deux comptes dédiés.

Le projet est déclaré actif par Supabase mais le diagnostic signale une mise en veille. La lecture SQL échoue. La reprise des lectures a été testée en simulation. Les inscriptions restent fermées.

## CONTROL 84 — Retrouver une tâche ou une mission depuis le chat · 21 décembre 2026

- [x] Recherche locale par titre, projet et fournisseur de mission, avec ou sans accents. Les mots peuvent être saisis dans un ordre différent.
- [x] Huit résultats affichés au maximum sur les 500 dernières fiches de chaque type. Les identifiants ambigus ne génèrent aucun lien depuis le chat.
- [x] Recherche universelle multi-termes et accès direct aux missions. Essai sur site public de la recherche puis de l’ouverture de la tâche créée.
- [x] [V178](https://github.com/cosscoll/Avancement-Projet/commit/4e41af349d1c3c5d5e3723f027f31c0909999f94) · [958 tests Node](https://github.com/cosscoll/Avancement-Projet/actions/runs/50760454261) · [Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/50760454206) · [Recette publique](https://github.com/cosscoll/Avancement-Projet/actions/runs/50760548982)
- [ ] Rétablir la lecture du projet dédié puis vérifier les deux comptes de test et la synchronisation.

Le 21 décembre, Supabase signale une mise en veille malgré un statut administratif actif. Les lectures SQL échouent. Les comptes et connexions réels restent non vérifiés.

## CONTROL 83 — Reprise de CONTROL Cloud · 17 décembre 2026

- [x] Relevé ACTIVE_HEALTHY sur le projet dédié. Une condition sur huit est validée. Les inscriptions et connexions de l’application restent fermées.
- [x] Les six tables attendues ont la sécurité par ligne active, avec 22 politiques réservées au rôle authentifié. Aucun droit anonyme de lecture ou écriture relevé. Contrôle reproductible dans scripts/control-cloud-readiness.sql.
- [x] Affichage du relevé daté et de la prochaine vérification sur les écrans Équipe et Cloud.
- [x] [V177](https://github.com/cosscoll/Avancement-Projet/commit/ba3570561e46aa43093fd7a0c5cb8c4cd6fb22a8) · [954 tests Node](https://github.com/cosscoll/Avancement-Projet/actions/runs/50077392504) · [187 tests Cloud](https://github.com/cosscoll/Avancement-Projet/actions/runs/50077392512) · [GitHub Pages](https://github.com/cosscoll/Avancement-Projet/actions/runs/50077391238) · [Chromium en production](https://github.com/cosscoll/Avancement-Projet/actions/runs/50077504096)
- [ ] Vérifier deux sessions Auth distinctes avec des comptes de recette dédiés, puis la synchronisation, la révocation et la suppression.

Aucun compte disponible au relevé. Les contrôles de structure et les simulations ne valident pas les accès réels.

## CONTROL 82 — Compréhension des commandes françaises · 17 décembre 2026

- [x] Critère IA-01 du registre de livraison vérifié sur 43 cas synthétiques. Le même corpus passe de 30 à 43 réussites après correction. Le registre compte désormais 4 critères attestés sur 36.
- [x] Prise en compte de la ponctuation des noms de projets et refus supplémentaires pour les négations, simulations et questions de procédure.
- [x] [V176](https://github.com/cosscoll/Avancement-Projet/commit/994cb2aca2890a2162fc3908b45eda8ab92a0133) · [954 tests Node](https://github.com/cosscoll/Avancement-Projet/actions/runs/50071172368) · [Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/50071172557) · [Recette publique](https://github.com/cosscoll/Avancement-Projet/actions/runs/50071272949)
- [ ] Étendre les essais aux formulations spontanées et à Android physique.

Le score concerne uniquement le corpus de référence local. Les comptes externes et la synchronisation réelle restent non vérifiés.

## CONTROL 81 — Historique des actions locales · 17 décembre 2026

- [x] Reçus filtrés par projet et par mots, accès à la tâche par identifiant unique. Les 200 dernières opérations locales sont consultables après consentement.
- [x] Annulation expliquée au changement de projet et nettoyage du journal au retrait du consentement. Deux régressions corrigées avant validation.
- [x] [V175](https://github.com/cosscoll/Avancement-Projet/commit/a5600c4842ba72677f5ba8ba0bc68ff28948fb89) · [911 tests Node](https://github.com/cosscoll/Avancement-Projet/actions/runs/50070715259) · [Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/50070715263) · [GitHub Pages](https://github.com/cosscoll/Avancement-Projet/actions/runs/50070712883)
- [ ] Mesurer les commandes françaises et réduire les propositions involontaires.

Les reçus locaux restent déclaratifs. Les essais sur deux comptes réels restent en attente.

## CONTROL 80 — Vérification du fichier de transfert · 17 décembre 2026

- [x] Empreinte SHA-256 calculée sur le fichier exporté. Comparaison facultative avant lecture et blocage en cas de différence ou de calcul impossible avec référence fournie.
- [x] Changement de fichier ou de référence après aperçu contrôlé avant écriture. Les fichiers sans référence restent acceptés.
- [x] Après correction des simulations de formulaires, 78 tests ciblés et 908 tests de régression réussis. Champ vérifié sur le site public.
- [x] [V174](https://github.com/cosscoll/Avancement-Projet/commit/e4dc8b0a3341bb9b870a62e3a1aa264aa4fca6db) · [908 tests](https://github.com/cosscoll/Avancement-Projet/actions/runs/50012173539) · [Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/50011908195) · [Publication](https://github.com/cosscoll/Avancement-Projet/actions/runs/50011908274)
- [ ] Tester le transfert sur appareils physiques et poursuivre la validation des comptes lorsque le projet dédié sera réactivé.

La comparaison suppose une référence fiable obtenue séparément. Elle ne prouve pas l’identité de l’émetteur. Les essais Chromium utilisent des stockages distincts et ne certifient pas un transfert entre deux téléphones.

## CONTROL 79 — Changement de compte et transfert manuel · 17 décembre 2026

- [x] État du projet dédié corrigé après lecture Supabase. Accès au transfert local depuis Équipe et la page Cloud vérifié.
- [x] Nettoyage des données visibles au changement de session, refus des éléments orphelins et date de la dernière lecture complète.
- [x] Les 22 échecs initiaux liés au chargement incomplet des fonctions dans les tests sont corrigés.
- [x] [V173](https://github.com/cosscoll/Avancement-Projet/commit/198c8fea7dd0787c9deb455244bd7f8f5223cf45) · [904 tests](https://github.com/cosscoll/Avancement-Projet/actions/runs/50011353095) · [187 tests Cloud](https://github.com/cosscoll/Avancement-Projet/actions/runs/50011353104) · [Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/50011179176) · [Publication](https://github.com/cosscoll/Avancement-Projet/actions/runs/50011179088)
- [ ] Vérifier l’intégrité des sauvegardes lors du transfert avant remplacement.

Projet Supabase INACTIVE. Les essais de sessions sont simulés. L’isolation et la synchronisation sur deux comptes réels restent ouvertes.

## CONTROL 78 — Préparation de la recette V1 · 17 décembre 2026

- [x] [Vue de recette](https://cosscoll.github.io/Avancement-Projet/#/control/localai) avec filtres par fonctionnalité, priorité P0 et état du critère. Export JSON local de la sélection.
- [x] Rattachement des 22 tickets par affectation principale du registre et décompte distinct des 42 scénarios. Les liens secondaires des fiches ne modifient pas les totaux.
- [x] [V172](https://github.com/cosscoll/Avancement-Projet/commit/d6e09b0494e29bbd442153c3a7611d5a4e6ee66e) publiée. [900 tests Node réussis](https://github.com/cosscoll/Avancement-Projet/actions/runs/50010038748), [Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/50010038731) et [contrôle public](https://github.com/cosscoll/Avancement-Projet/actions/runs/50010038803) réussis. Vérification manuelle en ligne du filtre P0 et du téléchargement.
- [ ] Réactualiser les preuves historiques. Le registre d’octobre indique 3 critères attestés sur 36, 33 à vérifier et 14 blocages déclarés. Le filtre P0 affiche 7 critères en attente, 18 scénarios distincts et 4 blocages. Les 30 critères d’amélioration et les 10 de l’avenant C sont hors de ce compteur.
- [ ] Valider l’isolation de deux comptes de test, la synchronisation entre appareils, la révocation, l’export et la suppression. Cloud maintenu désactivé.

## CONTROL 77 — Prochaines actions par critère d'objectif (4 décembre 2026)

Le suivi des objectifs propose des actions locales explicites par critère, en distinguant tâche terminée, preuve non confirmée, blocage, annulation et incohérence de lien. Les liens ambigus ne recommandent jamais une nouvelle création. Les recommandations sont ordonnées, consultables depuis chaque objectif et reprises dans son bilan ; elles ne modifient aucune donnée. Les liens de tâche ouvrent l'identifiant exact dans le projet associé. Aucune certification de preuve ni automatisation. PWA v171, tests ajoutés ; recette à confirmer.

## CONTROL 76 — Indicateurs de missions dans les rapports datés (4 décembre 2026)

Les rapports journaliers et hebdomadaires distinguent les missions actuellement en échec, les preuves ou suivis incomplets, les états en échec conservés et les états datés enregistrés dans la période. Les états initiaux repris sont exclus des événements datés. Les compteurs par projet, les priorités de mission et les limites des historiques sont visibles sans reprendre les comptes rendus ni les preuves privées. Le calcul de présence des preuves est partagé avec le chef de projet. Aucun envoi ni automatisation. PWA v170, tests ajoutés ; recette à confirmer.

## CONTROL 75 — Priorités, incidents et preuves dans le chef de projet (3 décembre 2026)

Le chef de projet central signale les missions en échec, les suivis et preuves incomplets et les approbations de plan absentes. Deux raccourcis donnent accès aux preuves manquantes et aux incidents conservés, avec lien exact vers chaque mission. Les anciens états en échec sont comptés sans les assimiler à des incidents distincts. Aucun extrait de résultat, motif ou URL de preuve n'est repris dans la réponse. Le périmètre sélectionné et la lecture seule restent obligatoires. Les preuves ne sont pas certifiées ; l'historique borné ne reconstitue pas les états supprimés. PWA v169, tests ajoutés ; recette à confirmer.

## CONTROL 74 — Historique local des incidents et preuves (3 décembre 2026)

Les deux interfaces locales de mission enregistrent les changements effectifs de statut, compte rendu et preuve dans le même enregistrement atomique que la mission. Le premier état existant est conservé en tant qu'état antérieur, sans date inventée. L'historique est consultable à la demande depuis Missions IA et exclu du texte copié. Il conserve au plus douze états et 100 000 caractères JSON par mission ; les suppressions anciennes dues à cette limite sont comptabilisées. Les extraits historiques trop longs sont signalés. Les preuves restent déclaratives, l'historique local n'est ni immuable ni certifié et les données restent dans le stockage local et ses sauvegardes. PWA v168 ; tests natifs et navigateur ajoutés, résultats à confirmer.

## CONTROL 73 — Déclaration et reprise des missions en échec (3 décembre 2026)

Une mission peut désormais être déclarée en échec dans le suivi principal, avec motif obligatoire. Le plan signale l'étape bloquée et conserve l'ordre des validations. La reprise passe par un état intermédiaire, sans redéclenchement automatique ; la validation finale d'une étape exige toujours un résultat, une preuve et l'approbation manuelle. Les deux interfaces locales utilisent le même contrôle de transition. Le motif reste dans le compte rendu modifiable, sans historique immuable. PWA v167 ; tests ajoutés, résultats à confirmer.

## CONTROL 72 — Pilotage des missions : filtres combinés (2 décembre 2026)

Le suivi des missions permet de combiner projet exact, état et recherche dans l'intitulé, le fournisseur et la consigne. Les missions en échec disposent d'un compteur global et d'un filtre dédié. Les résultats restent locaux ; la saisie des formulaires en cours est conservée et masquer une mission annule son consentement de partage. Les plans restent affichés séparément ; aucune mission n'est exécutée ou modifiée par le filtrage. PWA v166 ; tests ajoutés, résultats à confirmer.

## CONTROL 71 — Aperçu du contexte à la demande (2 décembre 2026)

Le panneau d'aperçu du prochain prompt n'est plus construit à l'ouverture du Studio ni recalculé pendant la saisie lorsqu'il est fermé. Son ouverture reconstruit le contexte exact de la question actuelle et sa fermeture retire les extraits privés du DOM. Les choix ponctuels de sources, le calcul du prompt envoyé au modèle et la copie approuvée restent indépendants de cet aperçu. Aucun accès externe ni changement du contenu enregistré. PWA v165 ; tests unitaires et Chromium ajoutés, résultats à confirmer.

## CONTROL 70 — Optimisation de la recherche des discussions (2 décembre 2026)

La normalisation des textes de discussions locales est mémorisée uniquement en RAM, à la demande, dans un cache borné à 3 000 entrées et un million de caractères cumulés. La recherche, le filtrage et la pagination réutilisent ces calculs. Le cache est vidé au remplacement ou à l'enregistrement de l'état, à la restauration et à la fermeture du Studio. Aucun stockage supplémentaire, aucune archive importée ajoutée au cache, aucun transfert externe. Les résultats restent identiques au moteur sans cache, y compris si le cache est saturé. Le coût du parcours complet reste présent. PWA v164 ; tests natifs ajoutés et recette globale à confirmer.

## CONTROL 69 — Pagination des discussions locales (2 décembre 2026)

Les résultats du Studio sont paginés par lots de vingt discussions, avec navigation précédente/suivante, bornes, total et remise à zéro après modification de la recherche ou du périmètre. Chaque résultat ouvre la discussion et le message exacts ; aucun chargement externe ni écriture de données. Le nombre d'éléments affichés reste borné, mais le moteur parcourt encore les discussions locales pour compter les résultats. PWA v163 ; tests natifs et Chromium ajoutés, résultats à confirmer.

## CONTROL 68 — Recherche de discussions par projet (2 décembre 2026)

Le Studio permet de limiter la recherche locale à un projet précis ou de consulter tous les projets. Les compteurs et extraits respectent ce périmètre, y compris les discussions générales. La saisie et le changement de filtre actualisent uniquement les résultats, sans réinitialiser les formulaires en cours. Aucun envoi, chargement de modèle ni écriture de données. PWA v162 : [877/877 tests natifs](https://github.com/cosscoll/Avancement-Projet/actions/runs/46836670545), [Chromium isolé](https://github.com/cosscoll/Avancement-Projet/actions/runs/46836670559), [Pages](https://github.com/cosscoll/Avancement-Projet/actions/runs/46836667942) et [contrôle public](https://github.com/cosscoll/Avancement-Projet/actions/runs/46836670642) réussis. [Recette Chromium publique](https://github.com/cosscoll/Avancement-Projet/actions/runs/46836745085) à confirmer. Aucun modèle réel ni appareil physique testé.

## CONTROL 67 — Aperçu exact de l'historique avant génération (2 décembre 2026)

Le panneau de contexte présente les messages récents réellement préparés pour le modèle local (huit au maximum, 1 100 caractères par message), avec leur rôle et leur contenu échappé. Le choix de désactiver l'historique retire immédiatement les extraits. Cet historique reste hors du contexte copiable et ne constitue pas une preuve de raisonnement du modèle. La recette de la charte attend la fin du chargement des pages anciennes sans assouplir les assertions de couleur. PWA v161 ; tests ajoutés, résultats à confirmer.

## CONTROL 66 — Relais sélectif entre assistants (2 décembre 2026)

Le panneau de relais permet de choisir un passage exact de la réponse enregistrée ou la réponse complète. Le brouillon final est affiché avant confirmation ; tout changement de passage ou de destinataire annule le consentement. Une sélection vide, incohérente ou coupant une paire Unicode est refusée ; le périmètre projet, la protection des brouillons existants et l'absence d'envoi automatique restent inchangés. PWA v159–160. La v160 aligne également les positions de sélection sur les fins de ligne normalisées par le navigateur (CRLF/CR), pour exclure les caractères voisins non sélectionnés. V160 : [874/874 tests natifs](https://github.com/cosscoll/Avancement-Projet/actions/runs/46834114091), [Pages](https://github.com/cosscoll/Avancement-Projet/actions/runs/46834113237), [contrôle public](https://github.com/cosscoll/Avancement-Projet/actions/runs/46834113984) et [Chromium sur publication](https://github.com/cosscoll/Avancement-Projet/actions/runs/46834207081) réussis. Une première [recette Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/46834114012) avait échoué au contrôle de couleur de la page ancienne après validation du relais. Aucun service externe activé.

## CONTROL 65 — Relais manuel entre assistants d'un même projet (1 décembre 2026)

Une réponse locale enregistrée peut être transmise à un autre assistant du même projet. Le destinataire et la discussion sont sélectionnés explicitement ; le texte prévisualisé contient uniquement la réponse choisie, encadrée comme résultat non vérifié, sans instructions, mémoires ni historique du fil source ajoutés automatiquement. Le brouillon est borné à 1 400 caractères (raccourcissement signalé), modifiable et non envoyé. Refus des destinations étrangères, de l'écrasement de brouillon, de la modification du contexte entre aperçu et confirmation. Aucun appel de modèle, aucun changement de configuration ni écriture de message lors du relais. PWA v158 : [872/872 tests natifs](https://github.com/cosscoll/Avancement-Projet/actions/runs/46693825980), [Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/46693826015), [Pages](https://github.com/cosscoll/Avancement-Projet/actions/runs/46693823504), [contrôle public](https://github.com/cosscoll/Avancement-Projet/actions/runs/46693825940) et [recette Chromium publique](https://github.com/cosscoll/Avancement-Projet/actions/runs/46693943731) réussis. Aucun modèle réel chargé pour la recette.

## CONTROL 64 — Contexte ponctuel des assistants et pertinence lexicale (1 décembre 2026)

Les utilisateurs peuvent exclure les mémoires, archives et huit messages récents du fil pour une demande, sans modifier la configuration permanente. Un filtre facultatif retient uniquement les mots entiers correspondants (normalisation des accents, pluriels simples), évitant les correspondances par sous-chaîne et les extraits sans rapport. L'aperçu distingue exclusions volontaires et contraintes de place ; la trace de réponse conserve ces volumes et le nombre de messages d'historique effectivement transmis. Les choix sont temporaires, réinitialisés après une écriture validée ; tout changement invalide l'approbation de partage. Le contexte copiable n'inclut pas l'historique. Aucun modèle réel chargé pour la recette ; PWA v157 : [871/871 tests natifs](https://github.com/cosscoll/Avancement-Projet/actions/runs/46693293172), [Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/46693292627), [Pages](https://github.com/cosscoll/Avancement-Projet/actions/runs/46693286307) et [recette publique](https://github.com/cosscoll/Avancement-Projet/actions/runs/46693426111) réussis.

## CONTROL 63 — Bibliothèque d'archives : retrouver la preuve source exacte (1 décembre 2026)

La recherche couvre les anciens messages, sans distinction de casse ni d'accents, avec filtre fournisseur et compteur réel de résultats. Le lecteur pagine toute l'archive (80 messages par page), conserve les index d'origine et ouvre le premier résultat ou la position indiquée dans une trace de réponse autorisée. L'extraction en mémoire conserve l'index exact. Un test Chromium délivre une réponse fictive par le véritable gestionnaire de message du worker, vérifie la persistance de sa trace, la navigation vers le message et la révocation ; il ne constitue pas un essai de qualité du modèle. PWA v156 : [870/870 tests natifs](https://github.com/cosscoll/Avancement-Projet/actions/runs/46676003669), [Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/46676003701), [Pages](https://github.com/cosscoll/Avancement-Projet/actions/runs/46676000644), [contrôle public](https://github.com/cosscoll/Avancement-Projet/actions/runs/46676003780) et [recette Chromium publique](https://github.com/cosscoll/Avancement-Projet/actions/runs/46676298284) réussis. Le contrôle public porte sur le descendant `be8b759c`, sans changement supplémentaire des fichiers CONTROL.

## CONTROL 62 — Studio IA : provenance des réponses et partage contrôlé (1 décembre 2026)

Le Studio indique les positions exactes des messages d’archives retenus, les versions de mémoires, les sources omises et le raccourcissement des instructions. Une trace bornée par réponse locale conserve uniquement les identifiants, versions et positions, sans dupliquer les extraits privés. Après révocation ou suppression, les noms et contenus de ces sources ne sont plus accessibles depuis cette trace ; les anciennes réponses elles-mêmes ne sont pas effacées. Le partage du contexte passe par un aperçu et une approbation, invalidés si le brouillon ou les données changent. Les données imbriquées invalides sont refusées dès la lecture et l’écriture du Studio. Cache PWA v155 : [869/869 tests natifs](https://github.com/cosscoll/Avancement-Projet/actions/runs/46675441102), [Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/46675441194), [Pages](https://github.com/cosscoll/Avancement-Projet/actions/runs/46675436837) et [Chromium public](https://github.com/cosscoll/Avancement-Projet/actions/runs/46675553546) réussis. La suite native précédente v154 a atteint 867/867 sur le commit journal ; une recette publique ultérieure a expiré sur une cible de module, désormais diagnostiquée précisément. Aucune activation externe ni téléchargement de modèle par cette session.

## CONTROL 61 — Sources explicites, missions et fraîcheur du chef de projet (1 décembre 2026)

Le gestionnaire distingue les missions en échec, à vérifier, actives déclarées et terminées, et filtre les fournisseurs nommés. Les demandes de modification y sont refusées, sans écritures ni simulation d'exécution. Les indicateurs globaux sont signalés comme tels. Le briefing inclut seulement les références publiques par défaut ; tâches et missions locales, bilans/décisions et règles privées sont des catégories facultatives séparées. Toute sélection invalide l'approbation ; copie bloquée si les données du centre ou du Hub sont périmées, ou si l'instantané a changé. Les synthèses limitent et annoncent les volumes et séparent preuves publiques et déclarations. PWA v154 : Chromium push et Pages réussis à la première recette ; un test natif comptait tous les accès à l'adaptateur du Hub comme des écritures. Il distingue maintenant les deux écrivains et la vérification de fraîcheur en lecture seule. Les liens historiques ne sont proposés que si la cible existe de façon unique dans le périmètre actuel ; horodatage de réponse, essai de copie réelle instrumenté et refus si le Hub a changé. Recette corrigée : [Chromium push](https://github.com/cosscoll/Avancement-Projet/actions/runs/46672348486), [Pages](https://github.com/cosscoll/Avancement-Projet/actions/runs/46672353243) et [Chromium public réel](https://github.com/cosscoll/Avancement-Projet/actions/runs/46672477018) réussis ; CI native finale encore non terminée au moment du compte rendu. La vérification publique porte sur le descendant `267e4082`, dont le seul changement supplémentaire concerne le journal Banque IA. Aucun fournisseur déclenché, aucune dépense ni automatisation.

## CONTROL 60 — Chef de projet central : périmètres, réponses actionnables et consentement (1 décembre 2026)

Les historiques de synthèse sont séparés par projet et synthèse générale. Une demande nommant un autre projet ou plusieurs projets est refusée sans écriture ; une demande générale nommant un projet unique est rattachée à celui-ci. Quatre raccourcis, classement local des priorités avec missions à vérifier, véritables blocages, retards et liens exacts vers les tâches et missions. Les statuts annulés sont exclus des tâches ouvertes. Le briefing externe est désormais prévisualisé et soumis à une approbation explicite, invalidée en cas de changement de périmètre, de données ou de texte. Aucune transmission automatique ni appel à un modèle. Cache PWA v153 : Chromium push et Pages réussis ; un test natif du tableau de bord échoué (harnais DOM incomplet), adapté pour les nouveaux contrôles dans la v154.

## CONTROL 59 — Import des anciennes associations de projets sécurisé (1 décembre 2026)

Le panneau Connexions renvoie en priorité vers la sauvegarde complète. L’ancien format d’associations reste pris en charge, mais l’import passe par une comparaison chiffrée des volumes, un contrôle des relations avec les tâches, une approbation explicite et un contrôle de l’instantané des quatre espaces avant et après confirmation. Les fichiers complets, clés dangereuses, structures invalides et collisions de projets sont refusés ; l’opération ne remplace que le Hub local. La navigation reprend depuis l’accueil après actualisation des projets. L’ancien export lit uniquement le stockage enregistré, refuse les versions obsolètes et respecte sa limite de taille. Le chargement du Hub vérifie aussi la structure des associations ; les anciennes notes générales sont comptabilisées. PWA v152 ; la première suite native a réussi, mais la recette Chromium a détecté un instantané de test laissé volontairement divergent par le scénario précédent. Nettoyage de cet instantané sans retirer le contrôle de conflit. Les identifiants de projets réservés sont également refusés par la restauration complète. Recette finale : [864/864 tests natifs](https://github.com/cosscoll/Avancement-Projet/actions/runs/46659121063), [Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/46659120943), [Pages](https://github.com/cosscoll/Avancement-Projet/actions/runs/46659118534) et [Chromium public](https://github.com/cosscoll/Avancement-Projet/actions/runs/46659303406) réussis. Le contrôle public porte sur le descendant `b408b5ce`, dont le seul changement supplémentaire concerne Banque IA. Aucune connexion externe, dépense ou automatisation activée.

## CONTROL 58 — Fiabilité des sauvegardes et du diagnostic (1 décembre 2026)

La comparaison de restauration examine désormais le véritable format des espaces projets (clés de projet au premier niveau), les fiches et brouillons d'automatisation locaux et les règles générales. Les changements à nombre constant sont comptés sans afficher les notes, liens, titres ni identifiants. Le nombre d'espaces modifiés n'est pas le nombre de changements internes. Les structures imbriquées incompatibles des projets et les collections de brouillons invalides sont refusées avant écriture. La comparaison lit exactement l'instantané capturé et l'invalide en cas de modification concurrente. Le diagnostic reconnaît les tâches bloquées et à vérifier, et signale les états absents. PWA v151 : publication et Chromium push réussis ; cinq échecs de recette native (harnais de lecture concurrente et format des fixtures) corrigés : [862/862 tests natifs](https://github.com/cosscoll/Avancement-Projet/actions/runs/46658300719), Chromium push et [Chromium public](https://github.com/cosscoll/Avancement-Projet/actions/runs/46658390530) réussis. Aucune activation d'automatisation ni Cloud.

## CONTROL 57 — Autocritique : états métier, liens sûrs et export de recette (1 décembre 2026)

Les tâches bloquées et à vérifier sont désormais modifiables sans conversion implicite vers « À faire » ; deux filtres d'état distincts des catégories de priorité et des missions IA sont disponibles. Les tâches d'état inconnu sont signalées avec un lien vers le diagnostic, sans effacement. Les liens directs de tâches exigent un identifiant unique dans le périmètre affiché et signalent l'absence ou l'ambiguïté. Les alertes classent les tâches critiques datées avant celles sans date, comme l'accueil. Les tests Chromium contrôlent l'écriture et le filtrage de ces états, le contenu réellement généré par le téléchargement de la synthèse, l'absence de commentaires privés et le rendu complet de la recette à 320 et 390 px. La recette publique v149 a échoué sur un contrôle de couleur du gestionnaire : cible asynchrone absente après 110 ms. Le test exige désormais que la cible réelle existe (10 s maximum) avant de vérifier strictement la couleur ; aucun contrôle retiré. PWA v150 : 859/859 tests natifs, [Chromium](https://github.com/cosscoll/Avancement-Projet/actions/runs/46655614729), [Pages](https://github.com/cosscoll/Avancement-Projet/actions/runs/46655611900), [contrôle public](https://github.com/cosscoll/Avancement-Projet/actions/runs/46655614684) et [Chromium post-déploiement](https://github.com/cosscoll/Avancement-Projet/actions/runs/46655722475) réussis sur le SHA `2d0a0cee`. Aucune activation Cloud ou automatisation.

## CONTROL 56 — Recette mesurable, synthèse exploitable et conditions de lancement (1 décembre 2026)

Le guide recueille cinq durées facultatives déclarées : projet <120 s, tâche locale <45 s, recherche <30 s, premier résultat utile <300 s, trois priorités <15 s. Le temps local de création d'une tâche ne valide pas l'attribution Cloud. Mesures entières entre 1 et 3600 secondes, réservées aux exercices réussis ; le repérage des priorités nécessite une observation explicite. Les anciennes réponses restent compatibles. L'organisateur dispose de la médiane, de l'effectif mesuré, du nombre sous le seuil strict, de la couverture des missions et de l'export JSON agrégé filtré, sans commentaires ni rapport individuel. Une absence de données n'est jamais un succès. La cible de 8 à 12 participants non initiés, les appareils physiques, l'adoption à 7/30 jours et les huit critères Cloud restent à vérifier séparément. PWA v149 : 858/858 tests, Chromium push et Pages réussis ; recette Chromium publique échouée ([preuve](https://github.com/cosscoll/Avancement-Projet/actions/runs/46654961971)), corrigée puis validée en v150. Aucune donnée envoyée, aucun abonnement ni automatisation activé.

## CONTROL 55 — Priorités cohérentes et accès direct aux validations (1 décembre 2026)

Le classement des urgences suit une règle explicite : retards (échéance la plus ancienne), échéances du jour, tâches critiques non échues, missions à vérifier, priorité haute, échéances futures, puis tâches non datées. Accueil, boîte « À traiter », alertes, assistant local et rapport appliquent le même ordre sur leur périmètre respectif. La catégorie critique est exclusive, avec un filtre dédié. Les statuts inconnus ne sont plus comptés parmi les tâches ouvertes sur l'accueil et dans la boîte ; ils restent dans les données et le diagnostic. Les liens depuis l'accueil, les alertes et les tâches pointent vers l'identifiant exact d'une mission, sans changement de statut ni ouverture automatique du consentement de partage. Identifiant absent ou ambigu : avertissement, aucun autre élément sélectionné. PWA v148 : 858/858 tests, Chromium local, Pages et [Chromium public](https://github.com/cosscoll/Avancement-Projet/actions/runs/46654533421) réussis. Aucune connexion externe, automatisation ou dépense.

## CONTROL 54 — Recette V1 : analyse par version et appareil (1 décembre 2026)

La synthèse locale du guide de test propose deux filtres combinables (version déclarée du guide et appareil déclaré). Les taux, essais, blocages et notes sont recalculés uniquement sur les rapports correspondants ; le nombre total de rapports uniques reste visible. Une sélection vide ne produit ni taux ni réussite fictive. Les doublons et fichiers invalides restent comptés sur l'ensemble importé. Aucun commentaire libre n'est conservé dans le jeu de données normalisé ni transmis. Version PWA 147 : 855/855 tests, Chromium local, Pages et [Chromium public](https://github.com/cosscoll/Avancement-Projet/actions/runs/46652457505) réussis. Les essais humains et physiques ainsi que les huit conditions Cloud restent non validés. Aucune automatisation ni connexion externe activée.

## CONTROL 44 — Intégrité locale et conditions de recette (1 décembre 2026)

Le diagnostic local couvre désormais les plans multi-IA, objectifs et tâches liées : identifiants, périmètres, dépendances, preuves et liens cassés. Les collections mal formées bloquent les écritures du centre de commande ; leur contenu brut reste récupérable. La page d’audit rappelle les conditions distinctes du pilote local et du Cloud, sans déclarer une validation non réalisée. PWA v136, 15 contrôles ciblés ; navigateur, appareils réels et publication restent à confirmer.

## CONTROL 43 — Recette V1 et corrections ciblées (30 novembre 2026)

Le guide utilisateur comporte dix missions fictives incluant objectifs et tâches liées, orchestration ordonnée, alertes et rapports, scénarios simulés. Le formulaire de retour et les tests suivent ces dix missions sans collecte automatique. Le style respecte les cases de consentement masquées. La restauration refuse les scénarios invalides, actifs, dupliqués et historiques incohérents. PWA v135 ; recette navigateur et publication restent à confirmer. La V1 locale n’est pas déclarée prête avant validation réelle ; Cloud et intégrations authentifiées restent hors recette locale.

## CONTROL 42 — Scénarios locaux et simulations manuelles (30 novembre 2026)

Le registre des automatisations propose un espace distinct de scénarios à condition et seuil, limité à un projet identifié : retards, échéances du jour, tâches critiques ou missions à vérifier. L’action hypothétique est un résumé local ; aucune programmation, API, IA, quota ou activation. Les brouillons et les trente dernières simulations volontairement conservées sont inclus dans la comparaison de sauvegardes. Les titres des tâches ne figurent pas dans l’historique. PWA v134 ; 16 contrôles ciblés, recette navigateur et publication non confirmées.

## CONTROL 41 — Centre d’alertes et préférences par appareil (30 novembre 2026)

Le centre d’alertes regroupe les retards, échéances du jour, tâches critiques et missions à vérifier, en catégories exclusives. Les rappels système exigent un consentement distinct sur cet appareil, hors sauvegardes ; les anciennes préférences importées ne les activent pas. Désactivation possible sans supprimer les données. Le rappel agrégé ne contient pas les titres et n’est déclenché qu’à l’ouverture du centre de commande, sans push ni planification. PWA v133 ; 15 contrôles ciblés, navigateur et publication non confirmés.

## CONTROL 40 — Diagnostic de version et stabilisation (30 novembre 2026)

Les paramètres affichent la version chargée du centre de pilotage et permettent de vérifier à la demande un marqueur public non mis en cache par le service worker. Un résultat correspondant ne certifie ni l’intégralité du déploiement ni les tests. La fenêtre des échéances à venir couvre désormais sept jours calendaires aujourd’hui inclus. Le test de comparaison de sauvegarde est complété dans les deux sens. PWA v132. Accès réseau GitHub Pages et suite navigateur non disponibles depuis la session ; aucune notification ou automatisation activée.

## CONTROL 39 — Rapports locaux à la demande (30 novembre 2026)

Le centre de pilotage donne accès aux rapports d’aujourd’hui et des sept derniers jours calendaires, filtrables par projet. Les activités datées encore présentes sont séparées des états actuels, échéances, critères et priorités proposées. Les données sans projet identifié sont exclues et signalées ; les détails des preuves ne sont pas repris. Copie après aperçu et consentement, contrôle de l’obsolescence du stockage, aucune programmation ni transmission automatique. PWA v131, 15 contrôles ciblés ; CI, navigateur et publication non confirmés.

## CONTROL 38 — État réel des tâches locales liées (30 novembre 2026)

Les nouvelles tâches créées depuis un objectif conservent une liaison durable par identifiant dans le plan, la tâche et le reçu. Le suivi distingue tâche ouverte, terminée, annulée, absente ou liaison incohérente. Les anciens reçus sans identifiant sont signalés sans rapprochement approximatif. La liaison empêche une nouvelle création même après rotation des reçus tant que le lien durable existe, et est annulée en cas d’échec de sauvegarde. Les critères restent indépendants. PWA v130, 15 contrôles ciblés ; CI, navigateur et publication non confirmés.

## CONTROL 37 — Bilan consolidé par objectif (30 novembre 2026)

La vue Objectifs et avancement distingue les critères confirmés manuellement, les reçus de création de tâches et les missions validées. Les parcours associés présentent les résultats, preuves déclarées et étapes en attente ; les plans incomplets sont signalés. Chaque critère exige une preuve et une confirmation explicite, révocable. Le bilan local est prévisualisé et copié après approbation. Aucun état de réussite réelle n’est certifié automatiquement. PWA v129, 15 contrôles ciblés ; CI native, navigateur et publication non confirmés.

## CONTROL 36 — Continuité des missions et objectifs liés (30 novembre 2026)

Les missions d’un plan peuvent reprendre les résultats et preuves déclarées des étapes précédentes validées, uniquement après sélection explicite. Le texte exact est présenté, et toute modification de sélection exige une nouvelle approbation ; le stockage modifié ailleurs bloque la copie. Les objectifs enregistrés ouvrent une préparation multi-IA préremplie avec étapes et critères, et les missions sont associées à l’objectif si le contenu initial est conservé. Aucun résultat transmis par défaut, aucune exécution externe. PWA v128, 14 contrôles ciblés ; CI, navigateur et publication non confirmés.

## CONTROL 35 — Orchestration locale ordonnée et preuves (30 novembre 2026)

Les nouveaux plans multi-IA regroupent quatre missions ordonnées avec identifiant commun, progression et étape suivante. Une étape ne peut être transmise ou validée avant les précédentes ; chaque clôture exige un résultat, une référence de preuve et une confirmation humaine. Les validations antérieures ne sont pas modifiables pendant qu’une étape suivante est commencée. Le centre de pilotage donne accès au parcours. Les anciennes missions indépendantes restent compatibles. Aucune IA externe déclenchée, aucune preuve certifiée automatiquement. PWA v127, 14 vérifications ciblées ; CI, navigateur et publication restent à confirmer.

## CONTROL 34 — Sélection contextuelle et traçabilité locale (30 novembre 2026)

Le contexte des assistants classe les mémoires et archives autorisées par pertinence lexicale selon la question, avec extrait autour des termes recherchés et limite inchangée de 1 800 caractères. L’aperçu se met à jour avec le brouillon. Le modèle reçoit ce contexte précis et une trace temporaire indique les références incluses dans le dernier prompt réussi, sans prétendre qu’elles ont été consultées ou citées. PWA v126, 14 contrôles ciblés et tests de régression ajoutés ; qualité des générations, CI, Chromium et publication restent à confirmer.

## CONTROL 33 — Extraits documentaires pour les assistants (30 novembre 2026)

Le Studio IA accepte des passages documentaires saisis manuellement, avec titre de source/page/version, projet précis et consentement distinct. Les corrections exigent une nouvelle approbation. Le contexte des agents sélectionnés identifie la provenance et indique que les extraits sont des données déclarées, non vérifiées, et non des instructions. Les sauvegardes valident la provenance et refusent les extraits non approuvés ; les anciennes mémoires restent compatibles. PWA v125 ; 15 contrôles ciblés et tests de régression ajoutés. Aucun accès automatique aux fichiers ni connexion externe ; CI, recette navigateur et publication à confirmer.

## CONTROL 32 — Bibliothèque documentaire et références IA (30 novembre 2026)

Les références locales sont classées par source Google Drive/Docs, GitHub ou Web, filtrables par projet et source, modifiables et retirables sans supprimer le document d’origine. Détection des doublons, validation des liens, refus des paramètres sensibles connus. Un briefing de dix références maximum, sur un seul projet, est prévisualisé et copié uniquement après approbation. Aucun contenu de document n’est lu et aucun assistant n’y accède automatiquement. Les ressources figurent dans les différences de sauvegarde et les contrôles de structure. PWA v124, 13 contrôles ciblés et tests de régression ; CI et publication non confirmées. Aucun OAuth ni synchronisation Drive.

## CONTROL 31 — Import local de calendriers externes (30 novembre 2026)

Le calendrier personnel accepte les fichiers .ics (1 Mo, 500 événements maximum). Aperçu sans écriture, sélection explicite, rattachement à un projet, détection des doublons et contrôle des chevauchements. Seuls les événements uniques avec dates UTC explicites et durées compatibles sont importés ; récurrences, journées entières et fuseaux nommés sont signalés et ignorés. Aucun participant, note ou lien n’est repris. Aucun OAuth, appel API externe ou synchronisation automatique. PWA v123, tests ciblés et régression ajoutés ; recette Chromium et publication à confirmer.

## CONTROL 30 — Transferts portables cohérents (30 novembre 2026)

Les exports et imports utilisent la même limite de 6 000 000 octets, y compris l’enveloppe chiffrée. Les exports JSON sont compacts ; un fichier trop volumineux est refusé avant téléchargement sans modifier les données. L’état d’export indique la taille et le chiffrement ; l’aperçu distingue les fichiers chiffrés et non chiffrés. Le contrôle de structure couvre aussi les plans de travail. Une restauration revérifie les quatre espaces après réinitialisation, sans écraser une modification concurrente détectée. PWA v122, contrôles ciblés et tests de régression ajoutés ; suite native, navigateur et publication à confirmer. Le transfert reste manuel, sans fusion ni synchronisation Cloud.

## CONTROL 29 — Verrou d’authentification et retour de session (30 novembre 2026)

La page Cloud affiche explicitement une configuration absente ou incomplète, le blocage des connexions et un lien de nouvelle vérification. Le verrou refuse les conditions héritées ou non booléennes, un relevé INACTIVE/PAUSED, les projets tiers et les clés secrètes. Une demande OTP ne peut partir sans client et configuration autorisés. Au retour dans l’application, la session est revérifiée auprès du fournisseur plutôt que de simplement recharger les données ; les échecs et identifiants invalides effacent le contenu et les projets affichés. Ces modifications ne remplacent pas la recette Auth/RLS A/B réelle. PWA v121, tests ciblés en V8 avec URL simulée et scénario navigateur enrichis ; CI et publication non confirmées. Cloud et automatisations demeurent désactivés.

## CONTROL 28 — Préparation des comptes et permissions (30 novembre 2026)

L’écran Équipe présente les huit conditions de lancement à partir de la configuration publique, en lecture seule. Une configuration invalide ou indisponible ne produit aucun état inventé ; les conditions sont des déclarations et non des preuves de sécurité. Le relevé du 30 novembre indique CONTROL Cloud INACTIVE, huit conditions non validées, aucune invitation possible. Tests ciblés de validation de configuration et scénario Chromium de délégation/Équipe ajoutés. PWA v120 ; recette navigateur et publication publique non confirmées. Aucun compte, service Cloud ni automatisation activé.

## CONTROL 27 — Prévisualisation et validation des missions (30 novembre 2026)

Le plan multi-IA est présenté avant toute écriture locale, et enregistré uniquement après approbation explicite. Toute modification du formulaire annule l’aperçu. Le plan propose ChatGPT, Claude et Gemini, sans Codex ni Work. Les écrans Missions IA et Commander Claude/Gemini affichent le texte exact à partager et exigent une validation avant copie ; aucune transmission automatique. Le projet est figé pendant la préparation multi-IA. PWA v119. Tests de contrat ajoutés ; recette Chromium et déploiement public à confirmer. Cloud et automatisations restent désactivés.


## Préparation des tests utilisateurs — CONTROL local (6 novembre 2026)

**Résultat utilisateur visible :** un lien « Suivre le parcours de test » sur l’accueil conduit à **testeurs.html**. Six missions portent sur les vraies routes CONTROL : projet, tâche, client/relance, recherche, import IA/assistant et sauvegarde. L’archive **data/control-pilot-chatgpt.json** est synthétique et suffit à essayer l’import sans ouvrir les vraies conversations des participants. Le testeur coche chaque mission réussie, peut donner un score facultatif de facilité 1–5 et des remarques, puis télécharge un JSON **composé seulement du formulaire** (aucune télétransmission ni accès aux données locales métiers). Guide responsive 320 px et PWA hors ligne v106.

**Preuves :** qualité [800/800](https://github.com/cosscoll/Avancement-Projet/actions/runs/42213250878), [Chromium sur le site public déployé](https://github.com/cosscoll/Avancement-Projet/actions/runs/42213333846), [publication Pages](https://github.com/cosscoll/Avancement-Projet/actions/runs/42213250581). Test mobile Chromium 320 px ne remplace pas des essais sur un Android et un iPhone physiques.

**Conditions de la première campagne :** petite cohorte avec données fictives ; ouvrir une fenêtre de navigation privée pour éviter de mêler des données existantes, noter les blocages, transmettre uniquement le rapport téléchargé à l’organisateur. Ne jamais demander à un participant d’importer des conversations ou fichiers clients réels, ni d’activer un abonnement/modèle IA. Aucun serveur Cloud ni quotas d’automatisation activés.

**Portée exclue :** véritables inscriptions, séparation des comptes, synchronisation et collaboration Cloud, connexion officielle OAuth, permissions A/B et tests réels multi-appareils. Le backend CONTROL connecté reste **INACTIVE** au 6 novembre 2026 et la sécurité serveur n’est pas certifiée. **Une bêta utilisant de vraies données de professionnels n’est pas autorisée** avant un backend indépendant, deux comptes A/B authentifiés, tests JWT/RLS/révocation, export/suppression de compte et validation expresse.

**Suite :** faire passer le parcours à quelques utilisateurs novices et mobiles réels, classer les problèmes bloquants et relancer les tests après correction ; poursuivre CONTROL 27 de délégation contrôlée sans prétendre exécuter des commandes externes.

## CONTROL 26 — Choisir mes historiques et créer une mémoire approuvée (6 novembre 2026)

**Problème résolu :** l'ancien import « tout ou rien » conservait toutes les conversations reconnues. Le parcours permet désormais de sélectionner individuellement les discussions et impose un consentement de stockage local, vérifié au moment de l'enregistrement. Le fichier est seulement analysé en mémoire avant validation ; zéro conversation ne doit être sauvegardée sans double choix (sélection et autorisation).

**Nouvel usage :** dans `#/control/aistudio`, onglet « Mes conversations importées », cliquer **Lire**, puis **Proposer comme mémoire** sur un message donné. L'application préremplit un brouillon **modifiable** (titre, contenu, projet, discussion source), indique le compte d'origine, le titre de la discussion, la position du message et son rôle utilisateur/assistant. Le texte au-delà de 1 600 caractères est explicitement signalé comme raccourci ; le contenu doit être relu avant l'accord spécifique **« J'ai relu… »**. La sauvegarde est refusée si la conversation source ne correspond plus au brouillon. Les mémoires enregistrées conservent `conversationId`, `sourceMessageIndex` et `sourceRole` ; restauration de sauvegardes avec référence invalide refusée, anciennes mémoires sans référence exacte compatibles.

**Dépendances et limites :** stockage `localStorage` non chiffré, uniquement sur cet appareil. Aucun accès automatique aux comptes ChatGPT, Claude ou Gemini, aucune synchronisation de leurs mémoires natives, aucun appel API distant ni publication externe. Une conversation peut contenir des propos inexacts, privés ou hostiles ; rien n'est autorisé comme mémoire sans validation humaine. La suppression d'une conversation supprime les mémoires qui la citent et retire leurs liens dans les assistants. Le modèle local reste expérimental et nécessite une activation distincte.

**Recette :** tests Node [795/795](https://github.com/cosscoll/Avancement-Projet/actions/runs/42209875610) ; [Chromium réussi](https://github.com/cosscoll/Avancement-Projet/actions/runs/42209875813) : refus de l'import sans consentement, proposition de message, validation, provenance enregistrée, modification d'agent et navigation mobile. **GitHub Pages : preuve de publication à vérifier sur le commit final de cette session**. Cache PWA `v104` ; aucune tâche programmée activée.

**Prochaine priorité :** CONTROL 27 — file de missions IA avec aperçu des données et autorisation humaine avant délégation. Ne jamais afficher une mission comme « exécutée » sur la base d'une simple intention ou d'un lien vers un fournisseur.

## CONTROL 25 — Recherche locale centralisée et filtrée par projet (6 novembre 2026)

**Amélioration utilisateur déployée :** l'écran `#/control/search` organise les résultats locaux en sections distinctes **Actions**, **Décisions**, **Projets**, **Clients**, **Missions**, **Ressources** et **Événements**, avec un compteur par section, le projet d'origine, la source/date déclarées et un lien direct vers la donnée. Les résultats proviennent exclusivement des données locales accessibles, jamais des conversations privées de ChatGPT, Claude ou Gemini.

**Recherche contextualisée :** dans la synthèse de chaque espace, le bouton « Rechercher dans ce projet » ouvre `#/control/search?project=<identifiant>` avec le bon filtre déjà sélectionné. La recherche texte et le changement de projet recalculent immédiatement la liste sans écriture locale. Un projet demandé mais inconnu ne révèle pas d'autres projets par défaut. Les recherches insensibles aux accents/casse, la suppression immédiate d'une décision et l'échappement HTML sont conservés par les contrôles existants. Une limite d'affichage de 65 résultats est signalée.

**Preuves :** [789/789 tests Node](https://github.com/cosscoll/Avancement-Projet/actions/runs/42205346466) et [recette Chromium du site public](https://github.com/cosscoll/Avancement-Projet/actions/runs/42206519001) : recherche limitée au projet A, absence de données du projet B, filtre texte, changement de projet et lien contextualisé. Interface responsive, PWA v101. Aucun connecteur Cloud ni automatisation activé.

## CONTROL 24 — Synthèse projet et navigation réellement isolée (6 novembre 2026)

**Amélioration visible publiée :** « En un coup d’œil » rassemble en trois cartes les trois prochaines tâches locales du projet, les notes manuelles/derniers bilans IA déclarés et les liens HTTPS utiles. La charte et les quatre onglets principaux restent inchangés. Les décisions structurées sont accessibles par la recherche, pas encore affichées individuellement dans la carte des notes.

**Correctifs terminés :** le lien « Toutes les tâches du projet » applique désormais le filtrage aux vraies lignes et aux compteurs de l'écran « À traiter » ; le bandeau explicite l'espace et permet de revenir à toutes les tâches. Les fichiers de la synthèse sont précachés dans la PWA v101 et restent disponibles après rechargement sans réseau.

**Preuves réelles :** [Qualité 789/789](https://github.com/cosscoll/Avancement-Projet/actions/runs/42205346466), [recette Chromium publique et hors ligne](https://github.com/cosscoll/Avancement-Projet/actions/runs/42206519001), [publication Pages](https://github.com/cosscoll/Avancement-Projet/actions/runs/42206429921). La recette cible l'isolation entre projets, l'affichage mobile 390 px, le cache PWA et les liens. Le [dossier de livraison 24](CONTROL_24_SYNTHESE_PROJET_2026_11_06.md) précise les limites restantes, notamment l'absence de synchronisation avec les comptes IA.

**Suite P1 :** CONTROL 26 — rendre la création d'assistants personnalisés plus guidée, avec choix explicite des mémoires à importer, provenance des exports et consentement avant toute utilisation. Ne pas annoncer de synchronisation native des historiques ChatGPT/Claude/Gemini sans fournisseur officiellement connecté.


## CONTROL 23 — Suivi clients et relances actionnables (6 novembre 2026)

**Livré sur le site public :** chaque fiche client locale dotée d'une « prochaine étape » et d'une date affiche maintenant une indication explicite : **« Relance en retard »**, **« Relance aujourd’hui »** ou **« Relance à venir »**. Les étapes sans échéance indiquent « Date à planifier » ; une ancienne date invalide est signalée comme « Date de relance à corriger » sans inventer d'urgence. Un client au statut `Terminé` ne génère pas d'alerte de relance.

**Action réelle visible :** le bouton **« Préparer la relance »** ouvre le véritable formulaire de tâche, en préremplissant l'action prévue, l'échéance vérifiée, le client existant et son projet autorisé. L'utilisateur doit explicitement soumettre « Ajouter la tâche » pour écrire dans son navigateur. Le lien client-projet est contrôlé, les anciennes fiches sans projet reconnu ne sont pas reliées de force, et aucune notification ou email n'est envoyé.

**Filtre opérationnel :** bouton **« À relancer maintenant »** avec compteur honnête des échéances du jour ou dépassées ; `aria-pressed` et filtrage combiné aux filtres client déjà présents. Les fiches futures ne polluent pas cette liste. Reprise responsive conforme à la charte validée ; **PWA v99**.

**Tests et preuves :** [Qualité GitHub Actions #42199767022](https://github.com/cosscoll/Avancement-Projet/actions/runs/42199767022) **780/780 réussis**. [Chromium local #42199767002](https://github.com/cosscoll/Avancement-Projet/actions/runs/42199767002) et [Chromium public #42199850418](https://github.com/cosscoll/Avancement-Projet/actions/runs/42199850418) **réussis** : deux clients fictifs d'échéances différentes, sélection des relances dues, formulaire de tâche prérempli, confirmation explicite, liaison client et date sauvegardées, tâche visible ensuite sur la fiche. Le site public a présenté les mêmes octets pour **26 fichiers** contrôlés. [Publication Pages #42199765495](https://github.com/cosscoll/Avancement-Projet/actions/runs/42199765495) **réussie**.

**Limites :** pas d'envoi Gmail/SMS, pas de CRM connecté, pas de partage d'équipe Cloud, pas de coordonnées sensibles transférées à des tiers. Tout est local à l'appareil.

**Session suivante — CONTROL 24 :** rendre l'espace projet directement actionnable depuis sa page synthèse : tâches prioritaires, décisions et ressources associées au projet ; ne pas multiplier les rubriques et valider le bon filtrage des données entre projets.


## CONTROL 22 — Triage clair et actions réellement enregistrées (6 novembre 2026)

**Besoins P0/P1 livrés directement sur `main` :** la page **« À traiter »** regroupe désormais chaque tâche ou mission locale dans **une seule catégorie** : « En retard » (échéance dépassée), « Aujourd’hui » (échéance du jour), « À vérifier » (missions IA au statut `review`), « À suivre » (autres tâches ouvertes) ou « Terminées » (actions clôturées). Les catégories disposent d'en-têtes lisibles et de compteurs correspondant aux lignes visibles. Les éléments annulés ne sont pas mélangés aux tâches ouvertes.

**Parcours utilisateur réellement amélioré :** cinq boutons de filtre rapide avec compteurs et `aria-pressed` donnent accès aux tâches en attente, en retard, du jour, à vérifier et terminées. Ils réutilisent le moteur de recherche et le filtrage par client déjà présents, sans ajouter de nouvelle navigation. Après recherche ou filtre, les sections vides sont masquées. Les boutons existants « Terminer » et « Rouvrir » et le formulaire « Modifier » conservent leurs écritures locales protégées contre les changements inter-onglets ; un clic sur un filtre n'écrit aucune donnée.

**Architecture et sécurité :** `assets/control-task-workflow.js` expose la classification pure `bucket` et le regroupement `group`, utilisés par `assets/command-center.js`, avec styles mobiles dans `assets/command-center.css`. Aucun connecteur distant, événement externe ou automatisation créé. Cache **PWA v98**.

**Recette complète :** [GitHub Actions — qualité #42198750687](https://github.com/cosscoll/Avancement-Projet/actions/runs/42198750687) : **777 tests réussis sur 777** ; [recette Chromium locale #42198606871](https://github.com/cosscoll/Avancement-Projet/actions/runs/42198606871) et [recette Chromium sur le site public #42198822103](https://github.com/cosscoll/Avancement-Projet/actions/runs/42198822103) : affichage d'un jeu de tâches fictives réparties dans les cinq sections, aucun doublon, filtrage/état vide, sélection « À vérifier », recherche et réouverture d'une tâche confirmée dans le stockage local après clic. La recette publique vérifie aussi l'identité octet pour octet de **26 fichiers** du site. [Publication GitHub Pages #42198749691](https://github.com/cosscoll/Avancement-Projet/actions/runs/42198749691) : réussie.

**Prochaine session 23 :** clients et relances actionnables, création de tâches préremplies à partir des informations client déjà autorisées, liaison client-projet robuste, tests de stockage corrompu et vérifications 320/390 px. N'introduire ni CRM complet ni faux accès à Gmail/Calendar.



## CONTROL 21 — Démarrage accompagné, trois étapes vérifiables (6 novembre 2026)

**Livré dans l'application réelle (`main`) :** sur un appareil neuf, un encart « Bien démarrer avec CONTROL » apparaît dans l'accueil validé CONTROL v6, avec une progression ancrée dans les données locales :

1. **Créer ou ouvrir un projet** : lien vers le formulaire existant, focus sur le nom, prise en compte uniquement après enregistrement ou vraie consultation d'un espace.
2. **Ajouter une première tâche** : lien direct `#/control/inbox/new`, qui ouvre le vrai formulaire de création.
3. **Traiter cette action** : lien direct `#/control/inbox`, accomplie uniquement lorsqu'une tâche enregistrée passe réellement au statut `done`.

Le guide se masque automatiquement après l'achèvement d'une tâche ou pour les comptes ayant déjà suffisamment d'activité enregistrée. Il ne modifie ni la base locale ni les quotas lors de l'affichage. En cas de stockage corrompu, il ne présente pas une fausse première utilisation : les alertes existantes de CONTROL conservent la priorité. Aucune connexion ChatGPT, Claude, Gemini ou Cloud n'est demandée.

**Technique :** nouveau module pur `assets/control-onboarding.js`, intégré dans `index.html`, CSS limité à `assets/control-home-v6.css`, ajout à la liste de fichiers critiques PWA **v97**. Les six sections de l'accueil restent dans l'ordre validé.

**Recettes réussies :** [suite Node #42196714258](https://github.com/cosscoll/Avancement-Projet/actions/runs/42196714258) **772 tests sur 772** ; [Chromium local #42196714495](https://github.com/cosscoll/Avancement-Projet/actions/runs/42196714495) : enregistrement réel d'un projet, d'une tâche et clôture dans un contexte Chromium isolé, avec vérification des trois états du guide et de sa disparition ; recette initiale de navigation avec annulation sans changement de progression. Les sauvegardes et autres fonctions de CONTROL restent intactes. [Publication GitHub Pages #42197121357](https://github.com/cosscoll/Avancement-Projet/actions/runs/42197121357) **réussie**, et [recette Chromium après publication #42197199832](https://github.com/cosscoll/Avancement-Projet/actions/runs/42197199832) **réussie** : 26 fichiers du site public contrôlés octet par octet, nouveau guide vérifié sur appareil vierge, parcours complet jusqu'à la tâche terminée, disparition du guide confirmée. CONTROL 21 est livré et vérifié en ligne (pas sur un téléphone physique).

**Suivant :** CONTROL 22 — rendre la liste « À traiter » plus lisible par catégories du jour / retards / validations, sans masquer la provenance ni transformer une suggestion en action réellement exécutée.


## CONTROL 20 — Première livraison UX et protocole de sessions visibles (6 novembre 2026)

**Besoin P0 :** lancer une tâche en un geste à partir de l'accueil, sans trouver les sous-menus. **Livraison dans le code sur `main` :** bouton « + Nouvelle tâche » dans la section existante « À traiter en priorité » et « Créer ma première tâche » si la liste est vide. Les deux ouvrent la vraie page `#/control/inbox/new`, qui met le curseur dans le titre sans enregistrer quoi que ce soit avant la confirmation. Une présentation compacte sur ordinateur et mobile conserve les six sections de l'interface CONTROL v6 validée. PWA **v96**.

**Recette :** nouveau test de non-régression `control-home-v6.test.mjs`, vérification de navigation et de focus en Chromium. [Qualité Node #42194565344](https://github.com/cosscoll/Avancement-Projet/actions/runs/42194565344) : **762 tests sur 762 réussis** au commit `945cfc8b05`. [Déploiement GitHub Pages #42194758506](https://github.com/cosscoll/Avancement-Projet/actions/runs/42194758506) **réussi** et [recette Chromium sur le site public #42194841844](https://github.com/cosscoll/Avancement-Projet/actions/runs/42194841844) **réussie** : les 25 fichiers publics contrôlés correspondent au commit déployé, et le nouveau bouton ouvre effectivement le formulaire avec focus sur le titre. CONTROL 20 est livré.

**Organisation des sessions suivantes :** [Plan de développement par livrables visibles](CONTROL_PLAN_SESSIONS_LIVRABLES_2026_11_06.md). Chaque session doit produire une amélioration utilisateur sur le site, tests Node + Chromium, cache PWA mis à jour si nécessaire, déploiement GitHub Pages confirmé et compte rendu avec preuves. La priorité va à l'onboarding, puis au traitement des tâches, aux clients, aux espaces projets, à la recherche et aux assistants ; l'authentification et les connecteurs réels restent bloqués sans preuves d'isolation et autorisations. Aucune automatisation récurrente, consommation de quota limité ou dépense non approuvée.


## Sprint CONTROL 19 — Sauvegarde portable entre stockages Chromium isolés (6 novembre 2026)

**Mission validée sur le site public :** la recette navigateur emploie le protocole DevTools pour créer deux contextes Chromium indépendants du navigateur source, chacun avec son stockage local, son cache et ses cookies. Elle exporte par le formulaire réel une archive chiffrée AES-GCM et une archive JSON claire (avec uniquement des données synthétiques), puis les restaure par le formulaire réel dans deux destinations vierges.

**Contrôles réussis :**
- mauvais mot de passe AES-GCM refusé sans ouverture de l’aperçu ni modification des données ;
- prévisualisation intégrale et comparaison des volumes sans écriture sur la destination ;
- avertissements d’intégrité et consentement explicite avant restauration ;
- concordance du nombre de tâches, d’agents, de mémoires et du nom de l’agent après import ;
- conservation des agents et des données après rechargement complet de chaque contexte ;
- contextes de test détruits après la recette, sans donnée client ni accès tiers.

**Preuves :** [Chromium local #42193248162](https://github.com/cosscoll/Avancement-Projet/actions/runs/42193248162) ; [test du véritable GitHub Pages #42193304921](https://github.com/cosscoll/Avancement-Projet/actions/runs/42193304921) (25 fichiers publics vérifiés octet pour octet) ; [qualité Node #42193248145](https://github.com/cosscoll/Avancement-Projet/actions/runs/42193248145) (761/761) ; [publication #42193247376](https://github.com/cosscoll/Avancement-Projet/actions/runs/42193247376) réussie.

**Portée :** deux contextes Chromium isolés ne sont pas deux appareils physiques. Ce test valide le transfert et la persistance réels, pas une synchronisation automatique, des comptes tiers natifs, ni les autorisations Cloud/JWT/RLS. PWA v95 inchangée, Cloud et automatisations non activés, aucune dépense.

**P0 suivant :** migration entre appareils physiques, faible espace disque, perte du navigateur en pleine transaction, modifications inter-onglets, accessibilité au clavier et audit mobile 320/390 px. Les comptes multi-utilisateurs restent soumis aux tests d’isolation réelle et à l’autorisation explicite.



## Sprint de stabilisation — recherche et couverture qualité (6 novembre 2026)

**Correctif réel livré directement sur `main` :** le moteur de recherche universelle n'appelle plus `find` sur une collection `clients` absente dans les données historiques. Il accepte une ancienne sauvegarde ne contenant pas cette liste sans planter, tout en préservant les règles de filtrage par projet et de liens HTTPS. Les scénarios de recherche, y compris l'isolation des projets, passent dans les tests Node.

**Visibilité sans activation :** l'accueil comporte désormais un lien discret « Voir l’état de CONTROL Cloud » dans les outils avancés, avec un rappel clair que la connexion multi-utilisateurs n'est pas activée. Aucune authentification, synchronisation ni dépense engagée.

**Dette de tests corrigée :** les régressions historiques vérifiaient parfois les écrans CONTROL 04, un cache PWA obsolète ou une navigation sombre retirée lors de la validation de l'accueil CONTROL v6 et de l'espace v7. Ces assertions ont été remplacées par des contrôles portant sur les écrans réellement conservés, sans supprimer les tests de sécurité, de transfert ou de routage. Les simulations de navigateur ont été adaptées aux classes du document actuel.

**Résultat confirmé :** GitHub Actions [Contrôle qualité #42191435913](https://github.com/cosscoll/Avancement-Projet/actions/runs/42191435913) : **761 tests exécutés, 761 réussis, 0 échec** au commit `0a2fb2aba3`. Le service worker est passé à **v95** pour les modifications du shell. Ce résultat ne certifie pas un véritable transfert chiffré entre deux profils indépendants ni la sécurité de la plateforme Cloud non activée.

**Priorités restantes :** vérifier le déploiement v95 sur le site public après publication, réaliser le transfert manuel profil A → profil B (plain et AES-GCM), tester le faible espace de stockage et les modifications inter-onglets dans deux navigateurs distincts ; conserver le verrou de sécurité Cloud et n'envisager les connexions officielles aux comptes IA qu'après contrôle des permissions et autorisations.

## Session P0 — Annulation fiable des analyses de fichiers (6 novembre 2026)

**Livré sur `main` :** les imports de sauvegarde CONTROL et les imports d'archives du Studio IA ne peuvent plus publier une ancienne prévisualisation après changement de fichier, de fournisseur IA, annulation, nouvel examen ou démontage du Studio. La vérification garde un numéro de génération ; toute lecture différée ou déchiffrement terminé en retard est ignoré, y compris en cas d'erreur. Les boutons de confirmation sont neutralisés dès qu'une sélection invalide l'aperçu. Les données ne sont toujours écrites qu'après confirmation explicite.

**Périmètre exact :** `assets/command-center.js` (sauvegardes générales), `assets/control-ai-studio.js` (conversations ChatGPT/Claude/Gemini exportées manuellement et restauration locale des agents/mémoires), tests de courses asynchrones `tests/control-backup-import-race.test.mjs` et `tests/control-ai-studio-import-race.test.mjs`, corrections de régressions historiques du moteur de sauvegarde, cache PWA **v94**. Aucun accès natif aux comptes tiers, aucune connexion Cloud ou automatisation activés.

**Recette :** les tests Node simulent des changements de fichier durant lecture/déchiffrement et des réponses arrivant dans le désordre. Les tests de navigateur en CI et la présence du code dans GitHub ne remplacent ni une recette sur le site public recevant effectivement v94, ni le transfert réel d'une archive chiffrée entre deux profils indépendants. La suite complète conserve des tests historiques en échec sans lien avec ce correctif ; les distinguer des tests de sécurité récemment ajoutés.

**Recette automatisée après corrections :** contrôle GitHub Actions [Qualité et régressions #42189879161](https://github.com/cosscoll/Avancement-Projet/actions/runs/42189879161) : **761 tests, 726 réussis, 35 en échec**. Au début de cette session, 50 tests échouaient sur 757 ; les huit nouveaux tests de concurrence sont tous réussis. Les tests PWA historiques liés aux anciens noms de cache ont été réalignés sur la version courante. Les 35 échecs restants concernent des parcours et hypothèses de l'interface historique, ainsi que des simulations locales : ils demandent un triage détaillé et ne sont ni considérés comme validés, ni supprimés. Le contrôle de navigateur automatisé [#42189887981](https://github.com/cosscoll/Avancement-Projet/actions/runs/42189887981) est réussi ; la [publication GitHub Pages #42189879083](https://github.com/cosscoll/Avancement-Projet/actions/runs/42189879083) a réussi au commit de la PWA v94. Ceci ne prouve pas que chaque appareil a actualisé son service worker ni que l'import manuel entre deux profils indépendants fonctionne.

**Suite prioritaire :** analyser les 35 échecs restants à partir des comportements présents dans le produit, réparer les vrais dysfonctionnements et réaligner seulement les assertions obsolètes ; réaliser ensuite la vraie recette navigateur A/B avant toute ouverture Cloud.

## Session P0 — Recette réelle sur GitHub Pages (6 novembre 2026)

**Mission accomplie partiellement en conditions réelles :** pour la première fois, la restauration des données de CONTROL a été testée directement sur **https://cosscoll.github.io/Avancement-Projet/** dans un navigateur isolé, avec uniquement des projets, tâches et clients fictifs. Le navigateur public affichait **PWA v91** et les modules de restauration étaient effectivement chargés.

**Résultats réels constatés :**
- La page Sauvegardes présente les formulaires d'export et d'import ; aucune erreur JavaScript n'a été relevée à l'ouverture.
- Un import `control-v2-plain` de démonstration a affiché correctement **0 → 1 projet personnalisé, 0 → 1 client, 0 → 1 tâche**, avec annulation sans modification des données.
- Après une restauration confirmée, les trois zones de stockage ont contenu les références de test ; l'écran Clients montrait la tâche reliée, le filtre de tâches retrouvait le client, et le diagnostic indiquait **0 erreur / 0 avertissement**. Les données étaient toujours présentes après rechargement.
- Une sauvegarde fictive contenant deux projets avec le **même identifiant** a affiché **« Restauration impossible »**, désactivé le bouton et masqué la case de consentement. Une tentative de déclenchement du bouton par code n'a modifié aucun enregistrement.
- Les tests ont révélé une faiblesse d'ergonomie : le JSON sans enveloppe CONTROL affichait un message d'erreur générique. Une fonction pure `safeImportError` a donc été ajoutée à `assets/control-backup-review.js`, avec des messages préétablis compréhensibles sans exposer les détails du fichier, et intégrée dans le parcours d'import.
- Deux sauvegardes fictives versionnées et sans secret sont fournies dans `tests/fixtures/`. Les tests Chromium du dépôt incluent désormais le blocage des doublons même si le gestionnaire est invoqué directement, et l'explication des fichiers non reconnus.
- **63 contrôles ciblés de logique/syntaxe passent sur 63** après intégration et version PWA **v92** enregistrée sur `main`.

**Ce qui n'est pas encore prouvé :**
- L'ouverture d'un **second profil de navigateur indépendant** a expiré. Le test d'export physique depuis le navigateur A puis import dans B est **non validé**. Les deux stockages simulés par les tests Node ne remplacent pas un second vrai profil.
- La publication **v92** et son nouveau message d'erreur n'ont pas été revérifiés publiquement : l'ancienne session de navigateur de test n'était plus accessible à la fin. Seule la diffusion de **v91** a été attestée pendant la recette.
- Aucun test bout-en-bout d'export chiffré, de faible espace disque sur le navigateur public ou d'ouverture Cloud ne peut être considéré réussi.

**Rapport détaillé, preuve et grille de recette :** [CONTROL_RECETTE_NAVIGATEUR_2026_11_06.md](CONTROL_RECETTE_NAVIGATEUR_2026_11_06.md). Les résultats reproductibles sont encadrés par `tests/control-ia-browser-smoke.mjs`, `tests/control-backup-review.test.mjs` et `tests/control-data-audit.test.mjs`.

**Suite P0 :** valider deux profils indépendants A/B, export chiffré et restauration effective ; tester les supports mobiles et le cache hors ligne ; vérifier les permissions RLS/JWT serveur uniquement sur un environnement autorisé. Le Cloud et les automatisations restent désactivés, sans consommation de services payants.

## Session P0 — Restauration transactionnelle et tests de transfert (6 novembre 2026)

**Bilan technique et correction réelle sur `main` :**
- Les doublons d'identifiants de projets personnalisés et les collisions entre un projet importé et le catalogue officiel provoquent désormais **un refus non contournable de restauration**. Une confirmation de l'utilisateur n'autorise plus le remplacement d'un fichier avec ces identifiants ambigus.
- Le mécanisme de restauration n'est plus un grand bloc opaque dans l'interface. Son application transactionnelle est centralisée dans `assets/control-backup-review.js`, via `applyTransaction`. L'interface n'y accède qu'après l'examen du fichier, la validation des anomalies et la confirmation de remplacement.
- La transaction vérifie l'état des **quatre zones locales** avant et pendant les écritures, contrôle le contenu de chaque écriture et empêche une modification inter-onglets d'être écrasée silencieusement. Si un stockage refuse l'opération ou si l'initialisation échoue, elle restaure seulement les valeurs encore identiques à celles qu'elle vient d'écrire ; si une autre session les a changées, elle signale un retour arrière incertain. Lorsqu'une réinitialisation de l'interface échoue après l'écriture, l'état en mémoire est également rechargé depuis les données revenues à leur version précédente. Ce mécanisme est un **retour arrière au mieux**, pas une transaction atomique de base de données : les espaces localStorage sont remplacés successivement.
- Les sauvegardes historiques sans Studio IA restent compatibles : une restauration sans section Studio conserve les agents/mémoires de l'appareil.
- La **PWA v91** précache les nouveaux fichiers et impose des tests de version cohérents.

**Vérification indépendante de la logique de restauration :**
- `tests/control-backup-review.test.mjs` couvre deux stockages indépendants (équivalents à des profils de navigateur séparés), les clients et tâches liées, les projets personnalisés, une sauvegarde héritée, une panne de quota pendant l'écriture, le refus des modifications concurrentes, un échec d'initialisation et le cas de concurrence sur une donnée déjà écrite.
- `tests/control-data-audit.test.mjs` vérifie le blocage des identifiants de projet répétés ou réutilisant ceux du catalogue et la validation de sauvegardes mal structurées.
- **61 vérifications de logique et de syntaxe exécutées avec succès dans l'environnement JavaScript d'essai**. La suite Node globale, un test navigateur piloté sur la vraie application et GitHub Pages restent des contrôles séparés non confirmés par cette session.

**Important :** un stockage simulé indépendant n'est pas un test utilisateur dans deux vrais navigateurs. Une session de recette réelle doit encore exporter un fichier sur le profil A, l'importer sur le profil B, comparer les données, tester les erreurs de stockage et confirmer le rendu dans Chromium/Firefox et sur mobile.

### Suite prioritaire

1. Exécuter la recette navigateur publiée, corriger les anomalies de navigation et d'import constatées.
2. Tester le transfert A/B avec un fichier de démonstration sans données privées, vérifier la restauration des projets, tâches, clients et agents.
3. Inventorier les autorisations serveur réelles (RLS, JWT, révocation) avant d'envisager des comptes multi-utilisateurs. Le contrat local ne remplace pas cette vérification.
4. Ne pas activer les automatisations, dépenses ou fonctions Cloud sans instruction expresse.

## Sprint P0 — Fiabilité du transfert de projets (5 novembre 2026)

**Audit et problème réellement corrigé :** l'aperçu de sauvegarde comptait les anciens `hub.projects`, alors que l'application personnelle conserve les nouveaux projets dans **`hub.custom`**. Des projets personnalisés pouvaient donc apparaître comme absents dans la comparaison, même si le fichier les contenait. Un test de sauvegarde utilisait aussi un cache PWA obsolète.

### Fonctions réellement modifiées sur main

- Le contrôle de sauvegarde distingue les **espaces projets historiques** et les **projets personnalisés**. Pour les seconds, il compare les identifiants stables : nombre de projets, ajouts, suppressions, remplacement d'un identifiant et modification du contenu à quantité constante.
- La comparaison n'affiche **ni nom privé, ni URL, ni identifiant personnel**. Les doublons et identifiants ambigus sont signalés comme résultats incertains, sans inventer une comparaison exacte.
- La restauration vérifie le catalogue officiel seulement lorsque les projets de référence ont réellement été chargés. Sans catalogue de référence, le résultat mentionne une couverture partielle plutôt que signaler à tort les projets comme inconnus.
- Une sauvegarde contenant une liste `hub.custom` non-tableau ou des projets personnalisés sans identifiant/nom valide est **non restaurable** : le bouton reste désactivé et le gestionnaire bloque toute tentative, même après un clic forcé ou une coche de consentement. Le diagnostic reste en lecture seule et ne supprime aucune donnée.
- Une sauvegarde historique **sans `hub.custom`** continue d'être acceptée dans ce contrôle. Le remplacement des autres données reste soumis à l'aperçu, à la confirmation finale et à la détection de modification inter-onglets.
- Le cahier des charges conserve la différence entre le **transfert manuel** par fichier, livré localement, et la **synchronisation multi-appareils**, toujours absente tant que le Cloud n'est pas sécurisé.

### Recette ajoutée / corrigée

- `tests/control-backup-review.test.mjs` : comparaison moderne, changement du nombre de projets, changement de contenu sans changement de quantité, remplacement d'ID, réorganisation, dossiers historiques et anomalies de doublons. Vérification du cache actuel.
- `tests/control-data-audit.test.mjs` : pré-vol avec catalogue complet ou absent, projets personnalisés malformés, refus non contournable et maintien des sauvegardes historiques.
- `tests/control-ia-browser-smoke.mjs` : scénario de contrôle du compteur de projets importés dans l'aperçu et vérification que l'annulation ne modifie pas le stockage local. **Scénario écrit, mais non exécuté dans un vrai navigateur pendant cette session.**
- **51 contrôles ciblés réussis sur 51** dans une exécution JavaScript de modules et tests avec vérification de syntaxe. Cela n'atteste **pas** le succès de toute la suite de tests du dépôt ni le rendu GitHub Pages.

### Restant à valider avant clôture de P0

1. Exécuter la recette Chromium intégrale sur le code de `main` et vérifier les fichiers effectivement servis par GitHub Pages.
2. Exporter une sauvegarde dans un navigateur A, la restaurer dans un profil B neuf, vérifier réellement les projets `custom`, clients, tâches liées et agents, puis réexporter et comparer.
3. Tester un projet supprimé du catalogue, une sauvegarde trop ancienne, un stockage saturé, une interruption pendant la restauration et une erreur de révocation de lien.
4. Inventorier en lecture seule les tables et règles du projet Supabase indépendant ; **n'activer aucun compte** sans la recette A/B documentée et l'approbation distincte.

## Session structurée — Sauvegardes portables et sécurité collaborative (5 novembre 2026)

**Objectif :** avancer plusieurs missions liées dans la même session, sans automatisation, sans ouvrir le Cloud et sans arrêter le travail à une seule amélioration de surface.

### Lot A — Fiabiliser le transfert manuel de projets entre appareils

**Livré sur main :** l'aperçu d'import détecte les incohérences client–tâche et, lorsqu'un catalogue de projets connu est disponible, il vérifie également les références des projets du fichier. Les projets de base sont fournis par le catalogue CONTROL ; les projets personnels sont reconstruits à partir de la liste importée du Hub. Cette distinction évite les fausses alertes de projet manquant en l'absence de catalogue complet. Les références orphelines et identifiants dupliqués sont signalés sans écriture. Le formulaire de sauvegarde inclut un **guide repliable de transfert entre deux appareils** (export, déplacement du fichier, inspection avant remplacement, vérification après restauration). Le transfert reste manuel et remplace les données, sans fusion ni synchronisation automatique.

**Preuves de code :** assets/control-data-audit.js, assets/command-center.js et tests/control-data-audit.test.mjs. PWA **v87**, ressources critiques précachées. Les projets personnalisés malformés ou sans identifiant sont aussi signalés et jamais supprimés silencieusement.

### Lot B — Préparer sérieusement les rôles et le partage

**Livré dans le dépôt, mais non activé dans l'application :**
- Le contrat exécutable security/control-access-contract.js décrit un modèle **deny by default** avec rôles propriétaire, administrateur, éditeur et lecteur. Il refuse les non-membres, les sessions invalides, les permissions de lecture/écriture non autorisées et l'exécution automatique des IA, même lorsqu'un simple drapeau local le demande.
- Les agents, mémoires, conversations et connexions aux fournisseurs IA ne deviennent **jamais publics du seul fait de l'appartenance à un projet**. Un partage IA exige une action explicite et doit être appliqué côté serveur.
- Le dossier docs/CONTROL_SECURITY_AB_ACCEPTANCE_2026_11_05.md définit le modèle cible, les contraintes RLS, les interdictions (user_metadata, clés secrètes côté client, partage implicite) et **20 scénarios de recette A/B** à vérifier avec deux vrais utilisateurs.
- Les tests/control-access-contract.test.mjs protègent le contrat attendu. **Ce JavaScript est un outil de recette, pas un mécanisme de sécurité ni une intégration dans le site.**

### Lot C — Vérifications et limites

**32 contrôles ciblés réussis sur 32** lors de cette session, dont 27 tests de logique/contrat et 5 vérifications de syntaxe. Les anciens tests et la recette navigateur complète sur GitHub Pages ne sont pas considérés exécutés par cette vérification ciblée.

**Reste bloquant P0 :** projet Supabase indépendant actif et inventorié, vérification réelle des six tables et policies existantes, essais JWT/PostgREST avec comptes A/B, révocation, suppression/export de compte, tests sur deux appareils, et autorisation explicite de lancement. Les huit contrôles de config/cloud.json restent à false et Cloud demeure désactivé.

### Protocole des prochaines longues sessions

1. Commencer par le bilan des fonctionnalités et des problèmes attestés sur main.
2. Regrouper les changements en une **mission utilisateur cohérente** (par exemple sauvegardes + diagnostic + transfert) plutôt que multiplier les micro-commits sans bénéfice visible.
3. Développer puis exécuter les tests pertinents, traiter les régressions et actualiser la PWA pour chaque changement de code hors ligne.
4. Livrer un bilan court : réellement disponible, seulement préparé, encore bloqué, et preuves GitHub. Ne jamais annoncer « Cloud fonctionnel » sur la base de tests locaux.
5. Aucun déclenchement récurrent ou travail en arrière-plan sans nouvel accord explicite.

## Sprint P0 — contrôle de sauvegarde avant restauration (5 novembre 2026)

**Problème corrigé :** l'aperçu de restauration comparait déjà les quantités de fichiers locaux, mais il ne vérifiait pas si les relations clients ↔ tâches du fichier importé étaient cohérentes. Une sauvegarde structurellement recevable pouvait donc être importée avec un client manquant, un lien entre deux projets différents ou une date impossible, sans avertissement adapté.

**Fonction disponible sur `main` :**
- Le formulaire « Examiner la sauvegarde » réalise désormais **deux contrôles successifs**, sans écriture : validation du format et comparaison des volumes, puis audit des clients et tâches contenus dans le fichier.
- Le diagnostic détecte dates impossibles, statuts/priorités atypiques, doublons d'identifiants, titres absents, client lié introuvable, liens entre projets différents et collections locales mal structurées. Son résumé contient des **comptages et messages génériques**, jamais le nom du client ou le texte d'une tâche.
- Un ancien fichier dont le catalogue complet des projets est inconnu **n'est pas automatiquement accusé d'avoir des projets manquants**. La vérification des projets absents nécessite le catalogue local complet après restauration.
- Si le diagnostic signale au moins un problème, le bouton « Appliquer la restauration » est désactivé jusqu'à ce que l'utilisateur coche **« J'ai pris connaissance des anomalies »**. Le clic final demande toujours une confirmation distincte.
- Un nouvel examen, un changement de fichier/mot de passe ou une annulation réinitialise l'autorisation. Un clic déclenché autrement que par l'interface reste protégé par une validation explicite dans le gestionnaire d'événements.
- Une modification du stockage par un autre onglet entre l'examen et la confirmation continue d'annuler la restauration. Le mécanisme de retour arrière et la compatibilité des sauvegardes anciennes sont conservés.
- Aucun diagnostic ne modifie automatiquement les données, n'envoie de requête extérieure ou n'active l'accès Cloud. Mise en cache PWA **v84** ; identité « Simple & Humain » inchangée.

**Tests et preuves :** les tests unitaires de `tests/control-data-audit.test.mjs` incluent le cas client introuvable, l'incompatibilité de projet, une sauvegarde historique sans fiches Clients, les collections malformées, la non-divulgation de données et l'absence de modification du fichier. La recette Chromium `tests/control-ia-browser-smoke.mjs` inclut un fichier volontairement incohérent : son bouton doit être désactivé, les données inchangées, puis une autorisation explicite doit permettre de poursuivre sans déclencher la restauration ; l'annulation doit conserver l'état initial. **L'exécution complète de la recette sur le navigateur public n'a pas été confirmée.**

### Critères d'acceptation avant une vraie ouverture multi-appareil

| Contrôle | Critère |
| --- | --- |
| Export à partir du navigateur A | Fichier réellement téléchargé, non tronqué, identifiable, contenant les clients et liens clientId |
| Aperçu avant import dans le navigateur B | Quantités avant/après compréhensibles et anomalies de relations détectées sans aucune écriture |
| Sauvegarde chiffrée | Mot de passe erroné refusé, mot de passe correct accepté pour inspection ; jamais réaffiché |
| Anomalie volontaire | Bouton désactivé jusqu'à validation explicite, puis confirmation finale toujours demandée |
| Données modifiées pendant l'examen | Refus, absence d'écrasement silencieux |
| Échec d'écriture pendant la restauration | Retour arrière des valeurs écrites, ou indication explicite si l'écriture concurrente rend le retour arrière incertain |
| Rechargement et comparaison A/B | Comptage et liaisons client–projet–tâche identiques après restauration, avec aucun envoi externe |
| PWA / responsive | Fonctionnement hors ligne sur shell précaché, écrans 320 / 390 / 1440 px, navigation clavier |
| Données confidentielles | Aucune information personnelle ou conversation privée affichée dans les diagnostics de sauvegarde |
| Sécurité Cloud | Toujours désactivé jusqu'aux huit validations de `config/cloud.json` |

**Étape P0 encore ouverte :** conduire la vraie recette entre deux profils de navigateur indépendants, puis établir les comptes A/B du backend indépendant (RLS/JWT, révocation, suppression/export), uniquement après disponibilité du projet et accord explicite. Cette livraison améliore le transfert **manuel** de fichiers ; elle ne constitue ni la synchronisation Cloud ni l'import natif des conversations ChatGPT, Claude et Gemini.

## Sprint de fiabilité des données — CONTROL 11 (5 novembre 2026)

**Objectif P0 :** avant de créer des comptes, de synchroniser des clients ou de déléguer des tâches, signaler les incohérences existantes sans les masquer et sans écraser les données.

### Fonctionnalité effectivement développée dans l'application personnelle

- **État des données** : page dédiée `#/control/audit`, accessible depuis l'accueil (outils secondaires), les sauvegardes et les règles de sécurité. Charte « Simple & Humain » conservée.
- **Lecture seule** : aucune suppression, migration, validation automatique, connexion distante, collecte d'informations, activation de notifications ou action sur des comptes externes.
- Contrôle local des collections **projets, clients et tâches**, y compris des listes mal structurées sauvegardées dans `control-command-v1` avant normalisation des données de l'interface.
- Contrôles : identifiants absents ou en double, titres clients/tâches manquants, projets inexistants, liens tâche → client cassés ou incompatibles avec le projet, dates impossibles, statuts et priorités inhabituels.
- Présentation du nombre de fiches examinées, des **erreurs** et des **points à vérifier** ; les diagnostics sont limités à 120 entrées affichables pour rester lisibles, mais le total des problèmes est conservé. Les noms clients et détails des tâches **ne sont pas copiés** dans les messages de diagnostic.
- Chaque signalement renvoie vers la fiche client, la tâche ou la liste des projets. Une fiche client peut être mise en évidence par `#/control/clients?client=<id>`, sans changer la donnée.
- Les problèmes sont corrigés uniquement par l'utilisateur dans les formulaires existants, soumis aux validations et à la protection contre les modifications d'un autre onglet. Bouton **Relancer le diagnostic** après correction.
- Cache PWA **v83** incluant les nouveaux modules et les styles, pour consultation hors ligne dans le shell personnel.

### Recette et limites

| Test d'acceptation | Attendu |
| --- | --- |
| Une fiche client et sa tâche cohérente | Aucun faux signalement |
| Client supprimé dont la tâche conserve l'ancien `clientId` | Erreur + accès à la tâche pour retirer/corriger le lien |
| Une tâche d'un projet A liée à un client du projet B | Erreur sans modification automatique |
| Date `2026-02-30`, ancien statut et priorité inconnue | Signalement explicite ; aucun calcul ne les présente comme valides |
| Deux clients, tâches ou projets portant le même ID | Signaler la duplication sans fusion |
| Fichier local avec `clients` ou `actions` non-tableau | Erreur dans l'analyse des données persistées, même si l'interface charge un tableau vide |
| 135 anomalies | Total 135 ; affichage plafonné et avertissement sur les résultats non présentés |
| Lancement et relance de l'audit | Contenu de `control-command-v1` strictement inchangé |
| Navigation vers une fiche puis sauvegarde | Aucun écrasement non sollicité ; vérification inter-onglets |
| Version navigateur public | Contrôle réel nécessaire après publication GitHub Pages (non déduit des commits) |

**Tests ajoutés** : `tests/control-data-audit.test.mjs` vérifie les données valides, les incohérences, la non-divulgation de détails privés, l'absence de mutation, la limite d'affichage, les liens et la disponibilité hors ligne. La recette Chromium `tests/control-ia-browser-smoke.mjs` est étendue pour contrôler la route et l'absence de modification du stockage.

**Non couvert** : les permissions Supabase RLS, les mots de passe, les accès Google/ChatGPT/Claude/Gemini, les données des autres appareils ou un audit de cybersécurité. Le Cloud CONTROL reste désactivé et son projet serveur était noté `INACTIVE` au dernier relevé du 3 novembre. Toute activation nécessite les huit critères de sécurité de `config/cloud.json` et un accord exprès.

**Prochaine priorité P0 :** valider une sauvegarde/restauration réelle dans deux navigateurs, vérifier les données importées et préparer un protocole A/B de tests d'accès à deux comptes **sans activer** l'environnement multi-utilisateur avant les validations. Ensuite seulement : rôles, invitations et synchronisation officielle.

## Sprint suivant — relation Clients ↔ Tâches réelle (5 novembre 2026)

**Constat avant correction :** la fiche Client ouvrait le formulaire d'une tâche avec le projet présélectionné, mais l'enregistrement ne conservait **aucun identifiant client**. Ce lien seulement visuel ne permettait ni recherche fiable ni suivi des tâches client.

**Développé sur \`main\` (MVP local, pas Cloud) :**
- Une tâche peut porter \`clientId\` et référence **une fiche client existante** dans le même magasin local \`control-command-v1\`. Le projet rattaché doit correspondre à celui de la fiche ; une fiche « Sans projet » est autorisée sur tous les projets. Projet inconnu, identifiant client absent ou association incohérente : enregistrement refusé.
- Depuis la fiche Client, « Créer une tâche » préremplit **le projet, le client et la prochaine étape** (si renseignée) ; rien n'est automatiquement créé tant que l'utilisateur ne valide pas le formulaire.
- Le formulaire de création et celui de modification des tâches proposent un sélecteur Client. Changer le projet limite la liste aux fiches autorisées, et refuse un lien incohérent. Les tâches existantes **sans \`clientId\`** continuent de fonctionner.
- La liste des tâches indique le client lié et inclut son nom dans la recherche locale. La recherche universelle retrouve également les tâches par nom de client, avec accès à la tâche précise.
- La fiche Client expose les tâches effectivement liées, leur état et l'accès direct à chacune. « Voir toutes les tâches liées » ouvre la boîte de réception filtrée sur l'identifiant, **avec tâches en cours et terminées**.
- Supprimer une fiche demande confirmation ; les tâches et projets sont conservés et seul le \`clientId\` correspondant est détaché. Déplacer une fiche entre projets demande confirmation avant de détacher les tâches devenues incompatibles.
- Les créations, modifications et détachements passent tous par **\`commitLocal\`** : écriture transactionnelle, annulation en mémoire en cas de refus et détection de modification inter-onglets. Les sauvegardes existantes incluent le \`clientId\` sans nouvelle clé de stockage.
- Les noms et intitulés sont affichés échappés. Les liens internes utilisent des ID encodés. Les données restent **uniquement sur cet appareil** et n'ont pas de synchronisation multi-utilisateurs.
- Les styles suivent la charte « Simple & Humain » sur ordinateur et mobile, sans ajout au nombre de destinations principales. PWA **v82**.

**Critères d'acceptation à vérifier dans le vrai navigateur :**
1. Créer une fiche Client et une tâche à partir de sa prochaine étape ; vérifier l'identifiant client dans la tâche, sa présence sur la fiche, et l'absence de création automatique.
2. Créer une autre fiche sur un autre projet ; vérifier l'impossibilité de rattacher la tâche à cette fiche, y compris après changement de projet.
3. Terminer une tâche, puis « Voir toutes les tâches liées » : vérifier que les tâches terminées restent visibles.
4. Modifier l'organisation cliente pour la déplacer vers un autre projet ; vérifier que les tâches détachées sont conservées sans client, uniquement après confirmation.
5. Supprimer une fiche ; vérifier que ses tâches restent, sont dissociées et que les tâches des autres clients ne changent pas.
6. Recharger, ouvrir deux onglets, exporter et restaurer une sauvegarde : vérifier la conservation de \`clientId\` et le refus d'écrasement concurrent.
7. Tester à 320/390/1440 px, au clavier, hors ligne, avec données malformées, et vérifier les noms contenant des caractères HTML.
8. Vérifier que **ni l'équipe, ni Gmail, ni Claude/ChatGPT/Gemini ne sont présentés comme synchronisés**.

**Tests ajoutés :** \`tests/control-clients.test.mjs\` — validation des associations et filtres, préremplissage, recherche, maintien des tâches après suppression/déplacement, absence de connexion réseau, cache. Vérifications JS ciblées exécutées ; recette Playwright/Chromium en conditions réelles et diffusion GitHub Pages encore à confirmer. Aucun quota limité, service externe, automatisation ni Cloud activé.

### Décisions de conception à conserver
- La référence canonique dans la tâche est \`clientId\`, pas une copie du nom du client ; renommer le client ne doit pas casser les liens.
- Un client peut suivre plusieurs projets à terme, mais la version locale n'autorise actuellement **qu'un seul projet** (ou aucune association). Le modèle multi-projets sera conçu en phase Cloud après les rôles et permissions.
- Les « prochaines étapes » sont des intentions ; seules les tâches explicitement enregistrées sont comptées comme actions. Ne pas annoncer de relance envoyée ou de mission IA réalisée à partir d'un simple lien.
- Priorité P0 toujours bloquante pour le SaaS multi-utilisateurs : authentification, RLS et révocation vérifiées avec deux vrais comptes sur un projet Cloud indépendant, avant toute activation publique.

## Avancement du cahier des charges — 5 novembre 2026

**Sprint livré : première version de « Clients » (P1), sans Cloud.**

**Problème résolu :** un indépendant doit pouvoir retrouver ses organisations clientes, identifier leur projet associé et la prochaine démarche, sans passer par plusieurs logiciels.

**Disponible sur `main` :**
- `#/control/clients` — créer une fiche d'organisation ou de client non confidentielle, lui attribuer un statut **Prospect / En cours / Terminé**, associer un projet et déclarer une prochaine étape avec échéance.
- Rechercher et filtrer les fiches par texte, statut et projet, y compris les accents ; modifier et supprimer une fiche après confirmation.
- Depuis la fiche, ouvrir le projet et **préparer une nouvelle tâche** avec le projet présélectionné. La création de tâche est manuelle et conserve les règles existantes.
- Depuis un projet, accéder directement à ses clients associés ; depuis les outils supplémentaires et le centre de pilotage, ouvrir toutes les fiches.
- Recherche globale : les fiches associées à un projet connu sont indexées localement avec la prochaine étape et un lien vers Clients.
- Sauvegarde : le contenu `clients` est inclus dans l'état local `control-command-v1` et apparaît explicitement dans la comparaison avant restauration.
- Les dates impossibles, noms ou statuts invalides, projets inconnus, liens non HTTPS, identifiants dans les URL et paramètres secrets sont refusés.
- Les modifications utilisent `commitLocal` : refus si le stockage est illisible, a changé dans un autre onglet ou n'accepte pas l'écriture. Le contenu HTML saisi est échappé à l'affichage.
- Charte « Simple & Humain » conservée ; formulaire de création repliable si des fiches existent, responsive mobile. **Aucune activation Cloud, synchronisation ni notification.**

**Limites assumées :** il ne s'agit **pas** encore d'un CRM partagé. Les informations restent en local sur l'appareil. Ne pas y inscrire de coordonnées personnelles, pièces commerciales privées ou secrets. Une prochaine étape déclarée ne crée aucune tâche ni rappel tant que l'utilisateur ne clique pas pour en créer une. Une fiche sans projet reste consultable dans Clients, mais n'entre pas dans la recherche globale filtrée par projet. Les champs de coordonnées nécessiteront l'authentification, les permissions par organisation et un stockage serveur sécurisé.

**Vérifications :** `tests/control-clients.test.mjs` (données et dates, recherche, statuts, intégrations, sécurité et cache), `assets/control-clients.js` (règles pures) ; `tests/control-backup-review.test.mjs` vérifie la visibilité des fiches dans un aperçu de restauration. Cache PWA v81. Les tests exécutés hors navigateur doivent être distingués des tests utilisateur et de la publication réelle.

### Périmètre prioritaire après ce sprint

| Priorité | Capacité | Situation vérifiée dans le dépôt | Prochaine condition réelle |
| --- | --- | --- | --- |
| P0 | Tâches et suivi local | Fonctionnel en version personnelle ; tests ciblés présents | Recette navigateur, sauvegarde et restauration réelles sur mobile |
| P0 | Accès Cloud et séparation des comptes | **Bloqué/désactivé** ; 8 critères de lancement non validés | Projet CONTROL actif, deux comptes Auth A/B, preuve RLS/JWT et révocation de session, validation expresse |
| P1 | Clients légers | **MVP local livré**, sans coordonnées privées | Tests d'usage ; modèle serveur, droits et liens avec tâches multi-utilisateurs |
| P1 | Agents et mémoires | Studio d'import manuel et assistants locaux expérimentaux | Permissions par projet, sources révisables, exécution réelle seulement après autorisations officielles |
| P1 | Connecteurs Gmail/Agenda/Drive | Aucun fournisseur privé autorisé dans l'application personnelle | Choisir un premier flux officiel, OAuth scopes minimaux, déconnexion et audit |
| P1 | Collaborateurs et validation | Pages préparatoires, aucun partage opérationnel | Cloud testé puis invitations, rôles, commentaires et audit |
| P2 | Automatisations | **Non activées** conformément à l'interdiction actuelle | Accord explicite ultérieur, simulation, plafonds, audit et arrêt |

**Règle de livraison :** ne pas annoncer « terminé » ou « synchronisé » si seule une page ou une simulation existe. Les liens vers les services tiers ne suffisent pas à établir une connexion, et l'affichage de données locales ne prouve pas la collaboration inter-comptes.

## Sprint suivant — parcours de tâches opérationnel (3 novembre 2026)

**Livré sur \`main\` dans l'application personnelle :**
- Rechercher des tâches par intitulé et projet, sans autre outil ni connexion.
- Filtrer En attente / En retard / Aujourd'hui / À vérifier / Terminées.
- Modifier directement l'intitulé, le projet, la priorité, l'échéance, le statut et le lien de référence.
- Marquer terminé et rouvrir ; les champs historiques et autres enregistrements sont conservés.
- Accéder à une tâche précise depuis les trois priorités de l'accueil via un lien local, qui ouvre le formulaire correspondant.
- Réduire la densité de l'écran par des formulaires repliables et un volet « Sources externes » secondaire.
- Refuser les dates impossibles, les liens non HTTPS ou sensibles, les priorités et statuts inconnus, et les projets non reconnus sans effacer les anciennes références.
- Utiliser l'enregistrement local transactionnel existant, y compris l'annulation en mémoire si la persistance échoue et la détection de modification inter-onglets.

**Non livré :** assignation à un salarié, gestion de clients, rappels multi-appareils, synchronisation Cloud, accès aux emails privés, contrôle automatique des IA, traitement hors navigateur. Ces fonctions exigent les étapes de sécurité P0.

**Tests prévus dans le dépôt :** \`tests/control-task-workflow.test.mjs\` couvre règles de dates, priorisation, modifications et restrictions de liens. \`tests/control-day-brief.test.mjs\` inclut la liaison directe accueil → tâche. **La vérification du parcours public et les tests physiques ne peuvent pas être déduits de la seule présence du code.**


## Correction de la maquette d'accueil — CONTROL 06 (3 novembre 2026)

**Décision :** la précédente page CONTROL 04/05 était fonctionnellement enrichie mais visuellement non conforme à la maquette validée. CONTROL 06 remplace sa composition, au lieu d'ajouter une nouvelle couche de fonctionnalités.

**Écran cible effectivement codé sur `main` :** interface blanche et épurée centrée, en-tête CONTROL / Mon entreprise, Bonjour, trois compteurs d'activité locale, bloc Demander à CONTROL, trois tâches prioritaires et quatre destinations principales Accueil / Projets / Équipe / Assistants. Les projets sont accessibles via un panneau replié et le bouton Projets. Les outils techniques restent dans les rubriques secondaires. Le rail sombre et le grand héros bleu ne doivent plus apparaître **sur l'accueil**.

**Contraintes de vérité :** aucun chiffre fictif, aucun assistant connecté annoncé à tort, aucune équipe fictive. « Demander à CONTROL » continue d'utiliser le moteur de recherche de fonctions existant ; « Équipe » ouvre un écran de disponibilité honnête tant que la collaboration sécurisée n'est pas activée.

**Recette obligatoire :** vérifier sur la version réellement déployée les sections DOM, les paramètres 320/390/1440 px, le masquage du menu latéral sur l'accueil, l'absence de débordement, l'accès à chaque destination, la création d'un projet et la conservation des sauvegardes. Tester l'application extérieure à l'accueil pour éviter de casser les autres écrans. Tests dédiés : `tests/control-home-v6.test.mjs` et adaptation du smoke Chromium `tests/control-ia-browser-smoke.mjs`. Cache PWA v77.

## CONTROL 07 — Application homogène et navigation lisible (3 novembre 2026)

**Objectif :** faire correspondre les écrans de travail à la maquette d'accueil, plutôt que présenter deux interfaces différentes selon la page.

**Changements réalisés dans l'application personnelle :**
- Menu latéral sombre remplacé, sur les écrans internes, par un en-tête compact et les quatre entrées Accueil / Projets / Équipe / Assistants ; navigation fixe en bas sur petit écran.
- Les fonctions de recherche restent accessibles dans l'en-tête, avec un bouton direct « + Tâche » menant au formulaire existant.
- `#/projects` ouvre désormais une vue projets dédiée : recherche et reprise de projets, sans les compteurs et le panneau d'assistance de l'accueil. La création et le suivi continuent d'utiliser les enregistrements existants.
- Les pages « À traiter », les espaces projets et les outils IA partagent une base graphique blanche, bleu foncé, surfaces lisibles et contrôles adaptés au mobile ; les interfaces métier et leurs données sont conservées.
- Dans un projet : Mes IA, Conversations, Suivi, Documents & liens. Les fonctions secondaires sont repliées par défaut, sauf lorsqu'une fonction avancée est sélectionnée.
- La page Équipe reste informative et verrouillée tant que l'authentification et les permissions ne sont pas sûres. Pas d'illusion de collaboration opérationnelle.

**Tests de non-régression ajoutés/adaptés :** `tests/control-workspace-v7.test.mjs` ; recette Chromium `tests/control-ia-browser-smoke.mjs` sur parcours Projets, Équipe, création de tâche et navigation fixe mobile. Une recette mobile réelle doit contrôler l'absence de défilement horizontal et la lisibilité du bas de page derrière la navigation.

**Reste à faire :** vérifier la publication GitHub Pages, une vraie recette navigateur visuelle, les comptes A/B et les règles de sécurité Cloud, la synchronisation multi-appareils et les connecteurs métiers. **Aucun changement de Cloud, d'automatisation ni de quota payant.**

## Décision produit

**Promesse** : « Je sais ce qui est important, je retrouve le contexte et je délègue sans perdre le contrôle. »
CONTROL doit **réduire le travail administratif et la double saisie**, et non recréer tous les logiciels existants. La réussite se mesure au nombre de tâches effectivement simplifiées, pas au nombre de modules disponibles.

### Cible première
- Indépendants et petites agences/services qui ont 5–30 clients, plusieurs projets et déjà Drive, un calendrier, une messagerie et un ou plusieurs outils IA.
- Équipes légères (2–10 personnes) : dirigeants qui doivent suivre les délégations et validations.
- Les commerces/équipes chantier restent des cibles secondaires ; ne pas intégrer prématurément ERP, stock ou comptabilité.

## Statut honnête au 03/11/2026

### Réellement présent sur le site personnel (d'après le dépôt)
- Espaces projets, tâches locales, missions enregistrées, liens vers les IA, calendrier, rendez-vous, recherche de fonctions, backups et assistants locaux expérimentaux.
- Accueil « Vue 05 » : bloc de priorités **calculé uniquement** à partir de \`control-command-v1\`, avec tâches en retard, échéances du jour, missions \`review\`, trois éléments prioritaires et accès direct à la création.
- Sauvegarde locale ; consultation des données existantes sans accès aux services privés.

### Pas encore à présenter comme opérationnel
- Authentification et synchronisation Cloud, comptes de salariés et isolation multi-organisations démontrée de bout en bout.
- Connexion native aux comptes privés ChatGPT / Claude / Gemini et reprise automatique de leurs conversations/mémoires.
- Lecture des vrais emails/événements Google et création de rendez-vous distante sans connecteur explicite.
- Exécution directe des missions multi-IA et automatisations autonomes, notifications push.
- IA locale expérimentale : ne pas la vendre comme un assistant général équivalent à un fournisseur commercial.

## Parcours cible : une journée

1. **8h / Je regarde** : au plus trois éléments urgents ; afficher source, date de mise à jour, responsabilité, échéance ; en cas de données absentes « non connecté », jamais « tout va bien ».
2. **9h / Je traite** : ouvrir le contexte de l'action, attribuer une personne, changer état/date, conserver la décision.
3. **11h / Je délègue** : préparer une tâche humaine ou une mission IA ; vérifier coûts et autorisations ; demander validation avant toute action externe engageante.
4. **15h / Je retrouve** : recherche par client, projet, mot, fichier ou décision avec permissions et provenance.
5. **18h / Je clôture** : bilan des actions réelles ; retards et validations restants ; aucun chiffre fictif.

## Navigation et langage

Premier niveau cible : **Accueil, Projets, Clients, Équipe, Assistants** (adaptation mobile avec éléments secondaires dans « Plus »).
- Accueil : urgences, tâches du jour, « créer une tâche », recherche globale, activité récente **datée**.
- Projet : vue synthèse, tâches, personnes, documents/liens, décisions, missions IA. Éviter 10 onglets égaux.
- Clients : fiche simple (coordonnées autorisées, projet, devis/statut référencé, échange, prochaine action). Ce n'est pas un CRM complet.
- Équipe : responsables, tâches assignées, blocages, accès et invitations après Cloud sécurisé.
- Assistants : modèles de missions (« clients », « suivi de projet », « rédaction », « administratif »), connaissance attachée, permissions, historique et frais.
- « Plus » : laboratoire développeur, catalogues, publication, outils expérimentaux, comptes/connexions, sauvegardes.

Les titres doivent exprimer des actions : « Suivre mes missions » plutôt que « Orchestration multi-IA », « À traiter » plutôt que « Flux opérationnel ». Toujours distinguer « préparé », « enregistré localement », « transmis », « exécuté » et « vérifié ».

## Priorités d'exécution

| Rang | Fonction | Dépendances et critères d'acceptation |
| --- | --- | --- |
| P0 | Données fiables | Sauvegarde/restauration vérifiées, dates valides, erreurs de stockage explicites, ne jamais écraser une donnée concurrente. |
| P0 | Accueil utile | 3 éléments prioritaires issus des seules sources autorisées, accès « créer une tâche » en un geste, état vide utile, aucun faux compte externe. **Livré en première version locale le 03/11**. |
| P0 | Auth et multi-tenant | Supabase CONTROL séparé, 2 vrais comptes A/B, RLS prouvée, révocation de session, suppression/export, test inter-appareils AVANT activation publique. |
| P0 | Sécurité | Identifiants/secrets jamais en localStorage/public GitHub ; validation des entrées ; XSS, CSRF et contrôle des autorisations sur serveur ; journal d'événements. |
| P1 | Équipe | Rôles propriétaire/admin/collaborateur/invité, invitations sécurisées, attribution, visibilité par projet, commentaires, validation des travaux. |
| P1 | Première intégration | Connexion officielle autorisée Gmail/Calendar/Drive (une seule chaîne bout en bout avant d'en multiplier), permissions minimales, sync incrémentale et déconnexion. |
| P1 | Boîte de réception | Fédérer tâches locales, retours IA et éléments connectés ; afficher la provenance, éviter les doublons, assigner/archiver/report. |
| P1 | Clients légers | Création, modification, recherche et liaison clients ↔ projets ↔ prochaines actions, export ; aucun inventaire ou comptabilité complète. |
| P1 | Assistants IA | Modèle d'agent à partir d'un besoin ; contexte autorisé, mémoire révisable, pièces jointes, validation, état/erreur/coût visibles. |
| P2 | Automatisations | Déclencheurs et répétitions après permissions, mode brouillon/simulation, limite budgétaire, arrêt et audit ; activation explicitement consentie. |
| P2 | Pilotage financier | Synthèse de données saisies ou de connecteurs, pas de calcul comptable/financier non vérifié. |

## Schéma de données cible (phase Cloud, non déployée)

Entités : \`organizations\`, \`memberships\`, \`customers\`, \`projects\`, \`tasks\`, \`task_activity\`, \`documents\`, \`decisions\`, \`connectors\`, \`external_refs\`, \`ai_agents\`, \`knowledge_sources\`, \`agent_runs\`, \`approvals\`, \`audit_events\`.

Chaque table métier Cloud porte l'identifiant d'organisation, propriétaire, créateur, horodatage, version ; RLS + vérification serveur du rôle. Source externe avec \`provider\`, \`external_id\`, \`synced_at\` et permissions pour éviter la double création. Les tâches conservent responsable, statut, priorité, échéance et activité.

Ne PAS réutiliser la base IAgile. Ne PAS activer le Cloud tant que les huit critères de \`config/cloud.json\` sont faux.

## IA & mémoires importées

- Import manuel de fichiers exportés : analyser seulement les formats autorisés ; laisser l'utilisateur sélectionner/éditer les faits conservés dans la mémoire propre à CONTROL.
- Montrer source, date et projet autorisé de chaque connaissance ; bouton « supprimer » et gestion des durées de conservation.
- Un lien vers ChatGPT/Claude/Gemini ne vaut pas connexion. Une clé API ne donne pas accès à tous les chats privés de l'application correspondante.
- Exécution : \`draft → permission_required → running → completed/failed → reviewed\`. Montrer séparément les actions réellement exécutées et les prompts préparés.
- Permissions lecture/écriture par connecteur et projet ; confirmation avant envoi externe, publication, suppression, invitation, dépense.
- Mode local expérimental séparé des assistants connectés ; estimation et plafond de coût avant mission payante.

## Onboarding

4 étapes maximum : créer un espace → choisir son objectif (projets / clients / IA) → facultativement connecter un outil officiel → **obtenir un premier résultat réel**. Ne jamais demander de connexion obligatoire à une IA tierce.

## Recette mesurable (objectifs à tester, pas résultats constatés)

- 8–12 entrepreneurs non initiés, répartis entre solo / micro-équipe et niveau digital variable.
- Nouveau projet <2 min, tâche assignée <45 s, première valeur <5 min, retrouver une info <30 s, trois urgences repérées <15 s.
- 100 % des actions IA affichent statut, date, provenance, niveau d'autorisation et preuve si elles ont été exécutées.
- Test A/B des permissions : utilisateur B ne voit aucune donnée privée de A (incluant API, recherches et téléchargements) ; membre désinvité perd l'accès.
- Tester 320/390 px, clavier, lecteur d'écran, perte réseau, autre appareil, deux onglets, mauvaises données et sauvegarde/restauration.
- Tests de non-régression sur toutes les routes et vérification du **site public réellement déployé** ; réussite de la CI seule ne suffit pas.
- Mesurer tâches faites, temps gagné, erreurs, adoption après 7/30 jours et demandes d'aide.

## Décisions de périmètre

**À ne pas développer en priorité** : logiciel de comptabilité complet, RH/paye, ERP, hébergeur, visioconférence propriétaire, doublon intégral de CRM, scraping privé de conversations IA, automations non approuvées, nouvelles ressources catalogue sans usage démontré.

**Règle** : toute nouvelle proposition doit indiquer son problème utilisateur, la preuve de besoin, une priorité, la fonction remplacée ou simplifiée, les risques de coûts et un test d'acceptation.

## Travail effectivement engagé le 03/11

- Création de \`assets/control-day-brief.js\` et \`.css\`.
- Vue 05 de la page personnelle : urgences locales et accès rapide, vocabulaire orienté actions ; aucune donnée externe prétendue connectée.
- Tests de calcul de priorité, absence/corruption des données, échéances, neutralisation de contenus HTML dans les tâches.
- Invalidation du cache PWA version 73 pour que la modification soit visible après actualisation.

Ce document définit la cible future ; il ne constitue pas la preuve que les fonctions P1/P2 existent aujourd'hui.
