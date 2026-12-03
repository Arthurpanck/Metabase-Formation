# Refonte de décembre 2026 : retours de l'utilisateur sur la playlist Intermédiaire

Note de cadrage partagée par toutes les sessions qui travaillent sur `videos_fr_entreprise/`.
**`videos_fr/` (les originaux) n'est pas modifié.** Numéros = rang actuel dans `2-intermediaire/` (voir `playlists.json`).

## 1. Règles communes à toutes les sessions

1. Lire `CLAUDE.md`, `docs/PROCEDURE.md`, `docs/PIEGES.md`, `docs/ENVIRONNEMENT.md`, puis `bash outils/installer.sh`.
   Créations originales déjà faites (modèles à suivre) : RETEX §64-66, §72-74 (`share-a-public-link`, `what-is-a-metric`,
   `kpi-cards`, `groups-and-permissions`, `create-an-alert`).
2. **Interface Metabase réellement rejouée en français**, version actuelle de l'image `mirror.gcr.io/metabase/metabase`
   (noter la version). Compte neuf + `preparer_donnees.py --reset` avant chaque prise. 1920×1080, 30 i/s, −16 LUFS.
3. **Voix** : Clémence – Warm E-learning Instructor, ElevenLabs `eleven_v4`, API REST (`outils/doublage/generer_voix_api.py`),
   une réplique par génération, test sur une réplique d'abord, aucune régénération « pour voir ». Glossaire à 0 bloquant
   (`outils/i18n/glossaire.py verifier … --ecran`) avant toute génération. Si ElevenLabs bloque : s'arrêter et le signaler.
4. **Ton** : formation en entreprise, pour des gens qui veulent apprendre. Aucune mention de version (« nouveau »,
   « depuis Metabase 5x »), aucun appel YouTube, aucune URL dite ou montrée, aucune offre Cloud. Les fonctions Pro /
   Enterprise peuvent être citées comme telles.
5. **Clarté avant tout** : annoncer le plan, découper en parties nettes (cartes de section / diapositives explicatives
   intermédiaires bienvenues, même style graphique que les autres vidéos : fond clair, police Lato, bleu Metabase),
   un exemple concret et réaliste par notion, récapitulatif final. Pas de passage vide : chaque seconde montre quelque chose.
6. **Recherche** : documentation locale `doc_fr/` + site metabase.com (docs, Learn) + recherche web pour vérifier les
   fonctionnalités réelles et les bonnes pratiques. Ne jamais présenter une fonction qui n'existe pas dans la version filmée.
7. **Habillage (important pour l'uniformité)** : livrer la vidéo **sans miniature d'ouverture et sans carte de fin**.
   Elle commence sur la première image utile et se termine 0,5 s après la dernière réplique / action. Une passe finale
   commune ajoutera à TOUTES les vidéos la même miniature d'ouverture (titre de la vidéo) et la même carte de fin
   « Merci d'avoir regardé ! » (logo), avec au plus 2 s de fin.
8. **Fichiers** : travailler dans un **nouveau** dossier `projets/<nouveau-slug>/` (ne pas modifier les projets existants,
   on peut les copier). Livrer dans `videos_fr_entreprise/_refontes/<nouveau-slug>/` :
   - `video.mp4` (sans miniature ni carte de fin) ;
   - `fiche.json` : `titre` (≤ 70 caractères, style des titres de `playlists.json`), `titre_miniature` (court, 2 lignes max),
     `playlist`, `rang_propose` + justification, `description` YouTube (même gabarit que `playlists.json`, sans renvois
     « Vidéo suivante » : la passe finale les recalculera), `hashtags`, `documentation` (liens), `prerequis`,
     `duree_s`, `version_metabase`, `remplace` (anciens fichiers remplacés), `ecarts_connus` ;
   - `RETEX.md` : ce qui a été appris (sera fusionné dans `docs/RETEX.md` par le chef d'orchestre).
   **Ne pas modifier** : `playlists.json`, `PLAYLISTS.md`, `README.md`, `RETOUCHES.md`, `retouches.json`, `docs/RETEX.md`,
   les `.mp4` existants de `videos_fr_entreprise/` et `videos_fr/`. Un outil de `outils/` ne change que de façon générique
   (le noter dans `RETEX.md` du livrable).
9. **QA** : sous-agent QA (Opus, effort `high`) en fin de parcours : planche d'images, transcription Whisper, glossaire,
   fin de vidéo, durée. Corriger avant de livrer.
10. Committer (sans `travail/`, `*.mkv`, `session.txt`, `fresh_user.txt`, `ids.json`, `debug/`) et pousser sur sa branche.
    Dernier message : résumé court (titre, durée, plan de la vidéo, crédits ElevenLabs consommés, écarts connus).

## 2. Retours, vidéo par vidéo (playlist Intermédiaire actuelle)

| N° | Vidéo | Demande | Lot |
|---|---|---|---|
| 01 | De Power BI à Metabase | passer dans **Avancé**, vers la fin, en bonus | finition |
| 02 + 03 | Expressions personnalisées / Colonnes personnalisées | **fusion et refonte** : intro de la 03 (excellente), illustration de la 02 (excellente), garder le zoom sur l'écriture correcte dans l'éditeur ; pas de calculs de dates (Metabase a déjà ce qu'il faut), ne jamais dire que ça sert à construire des dates, pas d'URL ; recherche web, ajouter ce qui manque, couper l'inutile | **R1** |
| 04 | Éditeur d'expressions | renommer « Éditeur de colonne calculée » ; fin blanche trop longue dès 1:00 | finition |
| 05 | Fonction if | couper proprement les 3 premières secondes ; vers 0:25 prononcer « case » correctement (à l'anglaise) ; montrer **en quoi** c'est un raccourci, avec un second exemple (vidéo plus longue) | lot 2 |
| 06 | Réutiliser ses agrégations | couper dès 1:28, carte de fin standard | finition |
| 07 | Jointures | 0:34 « bot par commande ? » incompréhensible : réécrire / reprononcer ; renommer « Comprendre ce qu'est une jointure » ; couper dès 3:21 | finition |
| 08 | Jointure sur expression | couper dès 1:08 | finition |
| 09 | Modèles | **refonte didactique 8-10 min, beaucoup de motion design** : partir d'un cas simple (tables brutes de sources différentes à croiser et préparer à chaque fois → un modèle, source unique de vérité, d'où partent les questions ; jointures, logique métier, métriques) ; garder la partie interface à partir de 1:05 ; montrer « Transformer une question en modèle » ; à quoi servent les métadonnées ; le modèle est recalculé ; aucune administration ; ouverture sur les transformations | **R6** |
| 10 | Métriques | couper dès 1:07 | finition |
| 11 | Importer un CSV | passer dans **Débutant**, juste avant ou après « Trouver ses données » ; montrer xlsx → csv avec « Enregistrer sous » ; retirer le passage sur les autres types de données ; supprimer **toute** la partie administration | lot 2 |
| 13-17 | ordre | Infobulles (16) passe en 13, puis Mettre en valeur une barre, puis Année sur l'autre, et avant Figer lignes et colonnes ; mettre à jour les renvois de fin | finition |
| — | **nouvelle vidéo** | paramétrer et personnaliser un graphique (pourcentage, ajouter une série, devise, couleurs, mise en forme conditionnelle…, selon le type de graphique), 7-8 min, playlist **Débutant** | **R4** |
| 20 | Graphiques trompeurs | ajouter un court passage dans l'interface réelle : retirer / ajouter un axe, modifier l'aspect d'une série, pour que l'on puisse reproduire | lot 2 |
| 21 | Combiner des graphiques | couper dès 2:00 | finition |
| 22 | Comportement au clic | **supprimer** (son contenu est repris par R2) | finition |
| 23 | Tableaux de bord interactifs | **refaire entièrement**, ~8 min, chaque fonctionnalité bien découpée et approfondie | **R2** |
| 24 | Événements sur un tableau de bord | **refaire entièrement** (incompréhensible) | **R3** |
| 25 | Documents | passer dans **Débutant** (vers la fin) ; montrer comment on les crée ; dire clairement à quoi ça sert (imprimer ? partager ? abonner ?) ; ajouter des sections | **R5** |
| 26 | Mode Recherche de l'IA | parfait ; passer dans **Débutant** après Documents ; ajouter à la fin comment on partage / utilise le résultat | lot 2 |
| toutes | habillage | miniature d'ouverture (titre) + même carte de fin pour **toutes** les vidéos des 3 playlists, ≤ 2 s de fin | finition |

## 3. Suivi des sessions

La playlist Débutant refaite (21 vidéos, branche `claude/charming-shannon-pidryf`) a été fusionnée dans `claude/clever-brahmagupta-epk2hx` (0cd4b43) : sa carte de fin (vrai logo) et sa règle 7 de lisibilité s'appliquent à tout.


| Lot | Session | Branche | État |
|---|---|---|---|
| R1 | Expressions personnalisées (fusion 02 + 03) | `claude/refonte-r1-expressions` | livrée |
| R2 | Tableaux de bord interactifs | `claude/refonte-r2-interactivite` | livrée |
| R3 | Événements | `claude/refonte-r3-evenements` | livrée |
| R4 | Personnaliser un graphique (création) | `claude/refonte-r4-personnaliser-graphique` | livrée |
| R6 | Modèles (refonte didactique) | `claude/refonte-r6-modeles` | lancée |
| R5 | Documents | `claude/refonte-r5-documents` | livrée |
| L2 | CSV, if/case, Graphiques trompeurs, Mode Recherche (une seule session, dans cet ordre) | `claude/refonte-l2-remontages` | livrée |
| F1 | habillage : outil `habiller.py`, miniatures + carte de fin unique, ≤ 2 s de fin (Débutant, Avancé, Int 01, 09, 12-19) | `claude/finition-habillage` | en cours (recadrée : carte de fin officielle `outils/montage/carte_fin/`, nouvelle playlist Débutant) |
| F2 | retouches légères Int 04, 06, 07, 08, 10, 21 (coupes, renommages, réplique « bot par commande ») | `claude/finition-retouches-int` | livrée |
| A1 | audit lisibilité + logos + QA : R1, R2 | `claude/audit-a1-r1-r2` | lancée |
| A2 | audit : R3, R4, R5 | `claude/audit-a2-r3-r4-r5` | lancée |
| A3 | audit : L2 (4 vidéos) + F2 (6 retouches) | `claude/audit-a3-l2-f2` | lancée |
| intégration | fusion des branches, habillage des livraisons, suppression de la 22, nouvel ordre, renvois, playlists, README, RETEX | `claude/integration-refonte-2026-12` | **terminée** |

### Vague 3 (2 décembre au soir)

| Lot | Session | Branche | État |
|---|---|---|---|
| R6, F1, F2, A1 | Modèles (10:33), habillage (46 vidéos), retouches légères, audit R1-R2 | fusionnées dans `claude/clever-brahmagupta-epk2hx` | terminées |
| A2b | reprise de A2 (coupée) : Événements, Personnaliser, Documents | `claude/audit-a2-r3-r4-r5` | fusionnée |
| A3b | reprise de A3 (coupée) : CSV, if/case, Trompeurs, Recherche, 6 retouches F2 | `claude/audit-a3-l2-f2` | fusionnée |
| A4 | audit des anciennes Intermédiaire 01, 12-19 (habillées) | `claude/audit-a4-intermediaire` | fusionnée |
| A5 | audit Avancé 01-08 (habillées) | `claude/audit-a5-avance-1` | fusionnée |
| A6 | audit Avancé 09-16 (habillées) | `claude/audit-a6-avance-2` | fusionnée |
| intégration | habillage des refontes, ordre, suppressions, renvois, playlists, README, RETEX | `claude/integration-refonte-2026-12` | **terminée** (3 décembre) : Débutant 25, Intermédiaire 20, Avancé 17 ; rapport [integration/RAPPORT.md](integration/RAPPORT.md), contrôles [integration/controles.md](integration/controles.md) |
| QA-D | QA globale Débutant (25), méthode `maj_debutant/qa-globale.md` | `claude/qa-globale-debutant` | terminée, fusionnée : aucun bloquant, [rapport](qa-globale-2026-12/debutant.md) |
| QA-I | QA globale Intermédiaire (20) | `claude/qa-globale-intermediaire` | terminée, fusionnée : aucun bloquant, toutes les demandes satisfaites, [rapport](qa-globale-2026-12/intermediaire.md) |
| QA-A | QA globale Avancé (17) | `claude/qa-globale-avance` | terminée, fusionnée : 4 fins bloquantes (voix sur la carte) et 139 trajets corrigés, [rapport](qa-globale-2026-12/avance.md) |
| chef d'orchestre | après les QA : durées reportées (`integration/maj_durees.py`), documents régénérés, contrôle « parole finie avant le fondu » ajouté à `controles.py`, fins de Débutant 13 et Intermédiaire 15 corrigées, `controles.py` : 0 écart sur 62 | `claude/clever-brahmagupta-epk2hx` | fait |
| QA-A (suite) | trajets A4 en « masque » des Intermédiaire 09, 11-15 contrôlés (44) : 3 refaits en « sprite » (13, 15), fin de la 13 refaite, [rapport](qa-globale-2026-12/trajets_intermediaire.md) ; `controles.py` : 0 écart sur 62 | `claude/qa-globale-avance` | terminée, fusionnée : **refonte terminée** |

### Fusion avec la session « Édition » (3 décembre)

| Lot | Session | Branche | État |
|---|---|---|---|
| fusion | refonte + session « Édition » (`claude/bold-curie-xuhtul`, partie de main du 24 novembre) : Avancé refait en 12 vidéos (01 refondue, SQL ordre / CTE, Metabot et SQL, Transformations, Power BI en bonus ; Connecter, Groupes, Studio, Bibliothèque supprimées), Metabot Débutant (n° 23), fin animée du logo sur les 58 vidéos | `claude/serene-tesla-vimxdx` | terminée : Débutant 26, Intermédiaire 20, Avancé 12 ; [README](README.md) « Fusion du 3 décembre 2026 », RETEX §86, [`integration/fusion_edition.py`](integration/fusion_edition.py) |
