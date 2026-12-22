# CONTROL — Journal des versions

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
