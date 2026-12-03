# Intégration de la refonte de décembre 2026 : rapport

Branche `claude/integration-refonte-2026-12` (partie de `claude/clever-brahmagupta-epk2hx`, audits A1-A6 déjà fusionnés).
Plan suivi : [`_refontes/PLAN_INTEGRATION.md`](../_refontes/PLAN_INTEGRATION.md). Aucune prise Metabase, **aucune génération
ElevenLabs** (0 caractère) ; `videos_fr/` non modifié.

## Ce qui a été fait

1. **Habillage des 16 livraisons** `_refontes/<dossier>/video.mp4` avec `outils/montage/habiller.py` (mode `contenu` :
   toutes finissent sur un récapitulatif ou du contenu, aucune sur une carte « À suivre »), pastille de la playlist de
   **destination**, `titre_miniature` de `fiche.json`, carte de fin officielle, miniature PNG 1280×720. Contrôle de
   l'outil sur les 16 : même fin de texte Whisper avant / après (ressemblance 0,98 à 1,00), fin 1,68 à 1,72 s après la
   dernière parole, sonie inchangée (±0,1 LU). Planche (miniature, 1ʳᵉ image, dernière image, carte de fin) regardée pour
   chacune. Mesures : `_refontes/habillage.json` (une entrée par fichier final, `source` = livraison).
   Les six retouches F2 n'avaient plus ni miniature ni carte de fin (coupées à 0,5 s après la parole par F2 / A3b) : elles
   ont reçu la carte officielle comme les autres (dont la 06 « Réutiliser ses agrégations », demande de l'utilisateur).
2. **Son en stéréo** : le corpus était en **mono** (62 vidéos sur 63) alors que la règle demande la stéréo. `habiller.py`
   sort désormais en stéréo ; les 46 vidéos déjà habillées (Débutant, Avancé, ancienne Intermédiaire 01 et 12-19) sont
   passées en stéréo, image copiée, son seul réencodé (AAC 192k 48 kHz), sonie identique à ±0,1 LU (−16,7 à −16,0 LUFS).
   `outils/montage/figer_ralentir.py` corrigé de façon générique : il garde le nombre de canaux et le niveau de l'entrée
   (il sortait en mono, ≈ 3 dB plus bas pour une entrée stéréo). Le correctif A3b de `composer.py` (recherche horodatée en
   rendu parallèle) était déjà en place.
3. **Ordre final, renommages, suppressions** (`integration/ordre.py`, `integrer.py appliquer`) : exactement le §3 du plan.
   Supprimées : Intermédiaire 03 « Colonnes personnalisées » et 22 « Comportement au clic » ; les anciennes versions
   remplacées ont été déplacées par `git mv` vers le nom de la vidéo qui les remplace (historique gardé), dont l'ancienne
   02 vers la fusion « Expressions personnalisées » ; plus aucun `.mp4` dans `_refontes/` (fiches, audits, RETEX gardés).
   Miniatures renumérotées comme les vidéos. Table des renommages : [`renommages.json`](renommages.json).
4. **Documents** : `playlists.json` (rangs, fichiers, titres, durées ffprobe, prérequis recalculés par slug, « À voir
   avant » / « Vidéo suivante conseillée », descriptions des trois playlists), [`PLAYLISTS.md`](../PLAYLISTS.md) régénéré
   en entier (`generer_docs.py`), [`README.md`](../README.md) (section « Refonte de décembre 2026 », chiffres, liens),
   [`RETOUCHES.md`](../RETOUCHES.md) (section « Refonte de décembre 2026 » vers fiches, audits et RETEX, `sections.py` ;
   51 liens vers des fichiers renommés corrigés), `docs/RETEX.md` §79 (synthèse des RETEX des livraisons, des audits et de
   l'intégration), §3 de [`REFONTE_2026-12.md`](../REFONTE_2026-12.md) (intégration : terminée).
   Prérequis recalculés : if / case, Jointures et Métriques citaient d'anciens titres (« Colonnes personnalisées »,
   « Jointures dans Metabase », « Modèles : une source de données propre ») : ils pointent maintenant vers Expressions
   personnalisées (Int. 01), Comprendre ce qu'est une jointure (Int. 05) et Modèles (Int. 07).
5. **Renvois dans les vidéos** : transcriptions Whisper `small` (fr) des 41 vidéos qui n'en avaient pas (16 livraisons,
   ancienne Intermédiaire 01 et 12-19, Avancé 01-16 ; Débutant : transcriptions de `maj_debutant/qa-globale/`), recherche
   des renvois dits, et dernières images des livraisons (cartes « À suivre »). Résultat : voir plus bas ; **aucun renvoi
   faux, aucune correction nécessaire**.
6. **Contrôles par script** sur les 62 vidéos : [`controles.py`](controles.py) → [`controles.md`](controles.md).

## Ordre final

### Débutant (25 vidéos, 82:07)

| N° | Titre | Durée | Source |
| --- | --- | --- | --- |
| 01 | Metabase en 3 minutes : des données au tableau de bord partagé | 3:05 | habillée F1, auditée |
| 02 | Concepts clés de Metabase : questions, tableaux de bord et collections | 5:43 | habillée F1, auditée |
| 03 | Poser une question dans Metabase avec l'éditeur graphique | 4:02 | habillée F1, auditée |
| 04 | Filtrer des données dans Metabase : texte, nombres, dates, booléens | 5:23 | habillée F1, auditée |
| 05 | Résumer des données dans Metabase : nombre, somme, cumul, par date | 4:24 | habillée F1, auditée |
| 06 | Choisir le bon graphique dans Metabase : 4 familles de visualisation | 4:45 | habillée F1, auditée |
| 07 | Graphique en barres dans Metabase : créer, trier, régler, empiler | 5:06 | habillée F1, auditée |
| 08 | Graphique en anneau dans Metabase en moins de 45 secondes | 0:44 | habillée F1, auditée |
| 09 | Camembert lisible dans Metabase : pourcentages, secteurs et couleurs | 2:08 | habillée F1, auditée |
| 10 | Personnaliser un graphique Metabase : formats, séries, axes, couleurs | 7:38 | `_refontes/customize-your-charts` |
| 11 | Tableau croisé dynamique dans Metabase : lignes, colonnes, totaux | 2:30 | habillée F1, auditée |
| 12 | Cartes d'indicateurs Metabase : nombre, tendance, jauge, progression | 1:48 | habillée F1, auditée |
| 13 | Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF | 6:01 | habillée F1, auditée |
| 14 | Enregistrer une question dans un tableau de bord Metabase | 1:32 | habillée F1, auditée |
| 15 | Filtres de tableau de bord Metabase : créer, relier et configurer | 5:43 | habillée F1, auditée |
| 16 | Regroupement temporel Metabase : un filtre pour changer de période | 1:05 | habillée F1, auditée |
| 17 | Filtres sur les cartes et les titres d'un tableau de bord Metabase | 1:05 | habillée F1, auditée |
| 18 | Exporter les données d'un tableau de bord Metabase vers Excel ou CSV | 0:48 | habillée F1, auditée |
| 19 | Abonnement à un tableau de bord Metabase : recevoir un PDF par e-mail | 0:58 | habillée F1, auditée |
| 20 | Alerte Metabase : être prévenu par e-mail quand l'objectif est atteint | 1:19 | habillée F1, auditée |
| 21 | Documents Metabase : créer, enrichir et partager un rapport | 3:38 | `_refontes/documents-metabase-debutant` |
| 22 | Mode Recherche de Metabase : l'IA explique une hausse, et on partage | 4:00 | `_refontes/mode-recherche-ia-partager` |
| 23 | Trouver ses données dans Metabase : recherche, palette et collections | 4:39 | habillée F1, auditée |
| 24 | Importer un fichier Excel ou CSV dans Metabase, pas à pas | 3:24 | `_refontes/importer-un-fichier-csv` |
| 25 | Raccourcis clavier Metabase : aller plus vite partout | 0:42 | habillée F1, auditée |

### Intermédiaire (20 vidéos, 75:23)

| N° | Titre | Durée | Source |
| --- | --- | --- | --- |
| 01 | Expressions personnalisées Metabase : colonnes, filtres, agrégations | 7:11 | `_refontes/expressions-personnalisees` |
| 02 | Éditeur de colonne calculée Metabase : fonctions et autocomplétion | 1:01 | `_refontes/new-in-metabase-54-custom-expression-ui-and-new-functions-retouche` |
| 03 | Fonction if dans Metabase : conditions, case et le raccourci | 2:31 | `_refontes/fonction-if-et-case` |
| 04 | Réutiliser ses agrégations dans Metabase : meilleur mois par année | 1:37 | `_refontes/new-in-metabase-56-reference-already-defined-aggregations-retouche` |
| 05 | Comprendre ce qu'est une jointure : de RECHERCHEX à la base de données | 3:28 | `_refontes/from-xlookup-to-database-joins-retouche` |
| 06 | Jointure sur une expression personnalisée dans Metabase | 1:11 | `_refontes/new-in-metabase-56-joins-with-custom-expressions-retouche` |
| 07 | Modèles Metabase : une source unique de vérité pour vos questions | 10:36 | `_refontes/models-single-source-of-truth` |
| 08 | Métriques Metabase : un calcul officiel, défini une fois pour tous | 1:24 | `_refontes/what-is-a-metric-retouche` |
| 09 | Plusieurs regroupements par date dans Metabase : année, mois, heure | 1:21 | habillée F1, auditée |
| 10 | Infobulles personnalisées dans Metabase : ajouter du contexte | 3:17 | habillée F1, auditée |
| 11 | Mettre en valeur une seule barre dans un graphique Metabase | 3:41 | habillée F1, auditée |
| 12 | Graphique d'une année sur l'autre dans Metabase avec Offset | 4:35 | habillée F1, auditée |
| 13 | Figer lignes et colonnes, séparer les séries dans Metabase | 1:09 | habillée F1, auditée |
| 14 | Cartes géographiques Metabase : épingles, régions, carte de chaleur | 3:09 | habillée F1, auditée |
| 15 | Diagramme de Sankey dans Metabase : visualiser un parcours | 3:57 | habillée F1, auditée |
| 16 | Boîte à moustaches dans Metabase : voir la distribution des données | 1:16 | habillée F1, auditée |
| 17 | Graphiques trompeurs : 6 pièges à éviter et les corriger dans Metabase | 9:16 | `_refontes/graphiques-trompeurs-et-axes` |
| 18 | Combiner des graphiques dans un tableau de bord Metabase | 2:15 | `_refontes/new-in-metabase-55-new-ways-to-visualize-retouche` |
| 19 | Tableaux de bord interactifs Metabase : explorer, filtrer, naviguer | 8:00 | `_refontes/interactive-dashboards-in-depth` |
| 20 | Événements Metabase : expliquer un pic ou un creux sur vos graphiques | 4:29 | `_refontes/events-and-timelines` |

### Avancé (17 vidéos, 61:08)

| N° | Titre | Durée | Source |
| --- | --- | --- | --- |
| 01 | Comment Metabase interroge votre base : SQL, synchronisation, cache | 7:23 | habillée F1, auditée |
| 02 | Éditeur SQL de Metabase : écrire et visualiser sa première requête | 1:06 | habillée F1, auditée |
| 03 | Paramètres SQL dans Metabase : variables, listes, filtres facultatifs | 7:26 | habillée F1, auditée |
| 04 | Variable SQL à plusieurs valeurs dans Metabase avec IN | 1:08 | habillée F1, auditée |
| 05 | Filtres de champ Metabase : des filtres intelligents pour le SQL | 7:03 | habillée F1, auditée |
| 06 | Regroupement temporel en SQL dans Metabase : année, trimestre, mois | 1:03 | habillée F1, auditée |
| 07 | Relier un filtre de tableau de bord à une question SQL Metabase | 6:37 | habillée F1, auditée |
| 08 | Extraits SQL Metabase avec paramètres : des filtres réutilisables | 0:52 | habillée F1, auditée |
| 09 | Metabot, l'assistant IA de Metabase : questions, graphiques et SQL | 3:19 | habillée F1, auditée |
| 10 | Générer du SQL avec l'IA dans Metabase, même en auto-hébergé | 1:34 | habillée F1, auditée |
| 11 | Connecter une base de données à Metabase : PostgreSQL pas à pas | 2:45 | habillée F1, auditée |
| 12 | Groupes et autorisations Metabase : décider qui voit quoi | 1:26 | habillée F1, auditée |
| 13 | Studio de données Metabase : transformations, définitions, dépendances | 5:24 | habillée F1, auditée |
| 14 | Transformations Metabase : un pipeline de données en SQL ou Python | 2:34 | habillée F1, auditée |
| 15 | Transformations Metabase : index, données en retard, réexécution | 2:31 | habillée F1, auditée |
| 16 | Bibliothèque Metabase : publier les données officielles de l'équipe | 1:44 | habillée F1, auditée |
| 17 | De Power BI à Metabase : retrouver vos habitudes étape par étape | 7:14 | habillée F1, auditée |

## Renvois relevés (tous justes après la renumérotation)

| Vidéo | Renvoi | Cible actuelle |
| --- | --- | --- |
| Débutant 10 Personnaliser un graphique | « Notre vidéo “Camembert lisible dans Metabase” détaille ces réglages » | Débutant 09, juste avant |
| Débutant 12 Cartes d'indicateurs | « À suivre : notre vidéo “Créer un tableau de bord” » (dit et affiché) | Débutant 13, la suivante |
| Débutant 13 Créer un tableau de bord | « Pour créer une question, voyez notre vidéo dédiée » ; « filtre… nous en reparlerons dans une autre vidéo » | Débutant 03 ; Débutant 15 |
| Débutant 20 Alerte | « Pour recevoir un tableau de bord à date fixe, voyez les abonnements » | Débutant 19, juste avant |
| Intermédiaire 07 Modèles | partie « Pour aller plus loin » : transformations, Studio de données | Avancé 13 et 14 (ouverture voulue par l'utilisateur) |
| Avancé 02 Éditeur SQL | « voyez notre vidéo Paramètres et filtres SQL » (dit et carte « À suivre » gardée) | Avancé 03, la suivante |

Aucune vidéo ne renvoie à « Colonnes personnalisées », « Comportement au clic », ni à un rang chiffré.

## Écarts connus restants

- **Titres affichés dans les vidéos ≠ titre YouTube** (cartes de titre d'origine, non régénérées) : Int. 04 affiche
  « Référencer des agrégations déjà définies » (titre : « Réutiliser ses agrégations ») ; Int. 06 « Jointures avec des
  expressions personnalisées » ; Int. 18 « D'autres façons de visualiser ». Sens identique, pas de version citée.
- **Int. 05 (Comprendre ce qu'est une jointure)** s'ouvre, après la miniature, sur ≈ 1 s de fond gris avant que
  l'animation RECHERCHEV / RECHERCHEX ne commence (animation d'origine).
- **Int. 08 (Métriques)** et les vidéos à carte de titre animée commencent par le fondu d'entrée de cette carte.
- **Carte de fin pleine ≈ 0,9 s** (fondu 0,3 s, fin 1,7 s après la parole) : réglage commun de `habiller.py`, identique
  sur les 62 vidéos.
- Les écarts propres à chaque vidéo sont dans `_refontes/<dossier>/fiche.json > ecarts_connus` et les `audit.md`.
- Son : stéréo obtenue par duplication du mono (la voix est mono par nature) ; AAC réencodé une fois de plus pour les 46
  vidéos déjà habillées (192k, perte inaudible).

## Ce que les QA globales doivent regarder en priorité

1. **Débutant 21-25** (Documents, Mode Recherche, Trouver ses données, Import CSV, Raccourcis) : enchaînement nouveau ;
   Mode Recherche suppose une métrique définie, alors que la vidéo Métriques est en Intermédiaire (la vidéo le dit en
   prérequis de la description).
2. **Intermédiaire 01-08** (bloc calculs, jointures, modèles) : quatre vidéos courtes d'origine (02, 04, 06, 08) au ton
   « nouveauté » plus vif entre des refontes longues et didactiques ; vérifier la cohérence du vocabulaire (« éditeur
   d'expressions personnalisées » dit, « colonne calculée » en titre).
3. **Les 16 vidéos habillées ici** : regarder le début (miniature puis fondu vers la 1ʳᵉ image) et la fin (récapitulatif
   figé jusqu'à la parole + 0,5 s, puis carte) en vrai, pas seulement sur planche.
4. **Son stéréo** sur un vrai lecteur (les 62 vidéos sont passées par un réencodage audio).
5. Les miniatures PNG (`miniatures/<dossier>/<NN>.png`) : lisibilité des titres sur deux lignes et choix de la vignette
   (Débutant 21 : une fenêtre modale assombrie).

## Résultat des contrôles

[`controles.py`](controles.py) sur les 62 vidéos : **0 écart** (détail et mesures par vidéo : [`controles.md`](controles.md)).
Fichiers 25 / 20 / 17 = entrées de `playlists.json`, miniatures 25 / 20 / 17 ; aucun doublon (titres, fichiers, slugs,
contenu) ; titres ≤ 70 caractères ; 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz **stéréo** ; sonie -16.7 à -15.9 LUFS ;
image à 1 s = miniature (écart 1.03-3.17) ; dernière image = carte officielle (écart 0.57-3.08) ; fin
1.64 à 1.86 s après la dernière parole ; liens Markdown résolus ; prérequis existants et placés avant ; « À voir
avant », « Vidéo suivante conseillée » et renvois « « Titre » (Playlist, n° NN) » justes.

Corrigé grâce au contrôle : **Intermédiaire 13 (Figer lignes et colonnes)** finissait 3,2 s après la dernière parole
(l'audit A4 avait ajouté de la carte de fin après l'habillage) : coupée à 68,0 s (fin 1,8 s après la parole, carte pleine
1,5 s, image réencodée `-crf 17`, sonie −16,4 LUFS inchangée). Seuil de la carte de fin pleine ramené de 1,0 à 0,8 s :
c'est le réglage commun de `habiller.py` (≈ 0,9 s sur les vidéos à fin la plus courte), pas un défaut.

Transcriptions des 62 vidéos (rang final) : [`transcriptions/`](transcriptions/).
