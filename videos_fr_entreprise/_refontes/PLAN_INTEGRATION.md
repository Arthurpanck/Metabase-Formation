# Plan d'intégration de la refonte de décembre 2026 (décidé par le chef d'orchestre)

Ce plan sert à assembler les trois playlists **après** les audits A2b, A3b, A4, A5 et A6. Il s'appuie sur les retours de l'utilisateur
(`REFONTE_2026-12.md` §2) et sur la playlist Débutant déjà refaite (21 vidéos, `maj_debutant/`).
Les vidéos de `videos_fr/` ne sont pas modifiées.

## 1. Branches à fusionner (dans `claude/clever-brahmagupta-epk2hx`)

`claude/audit-a2-r3-r4-r5`, `claude/audit-a3-l2-f2`, `claude/audit-a4-intermediaire`, `claude/audit-a5-avance-1`,
`claude/audit-a6-avance-2`. Les branches R1-R6, L2, F1, F2 et A1 sont déjà fusionnées ou contenues dans celles-ci.
En cas de conflit sur un `video.mp4` de `_refontes/`, garder la version **auditée** (la plus récente de la branche d'audit).

## 2. Habillage des livraisons `_refontes/`

Chaque `_refontes/<slug>/video.mp4` reçoit la miniature et la carte de fin officielle avec `outils/montage/habiller.py`
(commande exacte dans `_refontes/HABILLAGE.md`). La pastille de playlist est celle de la **destination** (colonne
« Playlist » ci-dessous). `titre_miniature` vient de `fiche.json`. Le contrôle du §5 s'applique à chacune.

## 3. Ordre final

### Débutant (25 vidéos)

| N° | Vidéo | Source |
|---|---|---|
| 01 | Metabase en 3 minutes | `1-debutant/01` |
| 02 | Concepts clés | `1-debutant/02` |
| 03 | Poser une question | `1-debutant/03` |
| 04 | Filtrer des données | `1-debutant/04` |
| 05 | Résumer des données | `1-debutant/05` |
| 06 | Choisir le bon graphique | `1-debutant/06` |
| 07 | Graphique en barres | `1-debutant/07` |
| 08 | Graphique en anneau | `1-debutant/08` |
| 09 | Camembert lisible | `1-debutant/09` |
| 10 | **Personnaliser un graphique** (nouvelle) | `_refontes/customize-your-charts` |
| 11 | Tableau croisé dynamique | `1-debutant/10` |
| 12 | Cartes d'indicateurs | `1-debutant/11` |
| 13 | Créer un tableau de bord | `1-debutant/12` |
| 14 | Enregistrer une question dans un tableau de bord | `1-debutant/13` |
| 15 | Filtres de tableau de bord | `1-debutant/14` |
| 16 | Regroupement temporel | `1-debutant/15` |
| 17 | Filtres sur les cartes et les titres | `1-debutant/16` |
| 18 | Exporter les données | `1-debutant/17` |
| 19 | Abonnement PDF | `1-debutant/18` |
| 20 | Alerte | `1-debutant/19` |
| 21 | **Documents** (refaite, venue d'Intermédiaire) | `_refontes/documents-metabase-debutant` |
| 22 | **Mode Recherche de l'IA** (venue d'Intermédiaire, partage ajouté) | `_refontes/mode-recherche-ia-partager` |
| 23 | Trouver ses données | `1-debutant/20` |
| 24 | **Importer un fichier Excel ou CSV** (venue d'Intermédiaire) | `_refontes/importer-un-fichier-csv` |
| 25 | Raccourcis clavier | `1-debutant/21` |

Raisons :
- « Personnaliser un graphique » arrive après les quatre vidéos de types de graphiques, dont elle est la synthèse, et avant le tableau croisé et les cartes d'indicateurs, qui en utilisent les réglages.
- Documents, puis Mode Recherche, viennent après les tableaux de bord et leur partage (demande de l'utilisateur).
- L'import CSV suit « Trouver ses données » (demande de l'utilisateur) : on trouve d'abord les données existantes, puis on ajoute les siennes.

### Intermédiaire (20 vidéos)

| N° | Vidéo | Source |
|---|---|---|
| 01 | **Expressions personnalisées** (fusion des anciennes 02 et 03) | `_refontes/expressions-personnalisees` |
| 02 | **Éditeur de colonne calculée** (renommée) | `_refontes/new-in-metabase-54-…-retouche` |
| 03 | **Fonction if et case** (raccourci montré) | `_refontes/fonction-if-et-case` |
| 04 | Réutiliser ses agrégations (coupée à 1:28) | `_refontes/new-in-metabase-56-reference-…-retouche` |
| 05 | **Comprendre ce qu'est une jointure** (renommée, coupée) | `_refontes/from-xlookup-to-database-joins-retouche` |
| 06 | Jointure sur une expression personnalisée (coupée) | `_refontes/new-in-metabase-56-joins-…-retouche` |
| 07 | **Modèles** (refaite) | `_refontes/models-single-source-of-truth` |
| 08 | Métriques (coupée) | `_refontes/what-is-a-metric-retouche` |
| 09 | Plusieurs regroupements par date | `2-intermediaire/12` |
| 10 | Infobulles personnalisées | `2-intermediaire/16` |
| 11 | Mettre en valeur une seule barre | `2-intermediaire/14` |
| 12 | Graphique d'une année sur l'autre | `2-intermediaire/15` |
| 13 | Figer lignes et colonnes | `2-intermediaire/17` |
| 14 | Cartes géographiques | `2-intermediaire/13` |
| 15 | Diagramme de Sankey | `2-intermediaire/18` |
| 16 | Boîte à moustaches | `2-intermediaire/19` |
| 17 | Graphiques trompeurs (passage sur les axes ajouté) | `_refontes/graphiques-trompeurs-et-axes` |
| 18 | Combiner des graphiques (coupée à 2:00) | `_refontes/new-in-metabase-55-…-retouche` |
| 19 | **Tableaux de bord interactifs** (refaite, reprend l'ancienne 22) | `_refontes/interactive-dashboards-in-depth` |
| 20 | **Événements** (refaite) | `_refontes/events-and-timelines` |

Ordre 10 à 13 : demande de l'utilisateur (Infobulles, Mettre en valeur une barre, Année sur l'autre, puis Figer). Les
jointures passent avant les modèles, qui s'en servent.

### Avancé (17 vidéos)

Les vidéos 01 à 16 restent dans l'ordre actuel. La 17, **De Power BI à Metabase**, est un bonus en fin de playlist
(demande de l'utilisateur). Source : `2-intermediaire/01`, déjà habillée avec la pastille « Avancé ».

### Supprimées

- `2-intermediaire/22` (Comportement au clic) : son contenu est repris par Tableaux de bord interactifs.
- `2-intermediaire/02` et `03` : remplacées par la fusion.
- Les anciennes versions de 04 à 11 et de 20 à 26 : remplacées par les livraisons.

## 4. Fichiers et documents

- `git mv` ou remplacement vers `NN - Titre YouTube.mp4`, avec le titre de `fiche.json` (« : » devient « - » dans le nom de fichier, comme aujourd'hui).
- `playlists.json`, `PLAYLISTS.md` et `README.md` sont régénérés avec les titres, descriptions, durées, prérequis, « À voir avant » et « Vidéo suivante conseillée » recalculés. On réutilise `maj_debutant/generer_docs.py` si c'est adapté.
- `RETOUCHES.md` : une section « Refonte de décembre 2026 » qui renvoie aux `audit.md` et `fiche.json`.
- `miniatures/<dossier>/<NN>.png` sont renumérotées comme les vidéos.
- `docs/RETEX.md` : une section qui résume la refonte et reprend les `RETEX.md` des livraisons et les apprentissages des audits.
- Dans les vidéos elles-mêmes, les renvois dits ou affichés (« À suivre », « Voir aussi », « voyez notre vidéo… ») doivent désigner des vidéos qui existent, à leur nouvelle place. On les liste et on corrige ce qui est faux : carte, ou réplique coupée ou remplacée.

## 5. Contrôles de l'intégration

Contrôles par script, sur les 62 vidéos :
- le nombre de fichiers par dossier est égal au nombre d'entrées JSON ;
- pas de doublon, titres de 70 caractères au plus ;
- 1920×1080, 30 i/s, −16 LUFS ;
- miniature au début et carte de fin officielle à la fin, fin au plus 2 s après la dernière parole ;
- tous les liens Markdown résolus ;
- chaque prérequis cité existe et se trouve avant.
