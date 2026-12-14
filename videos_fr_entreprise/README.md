# Vidéos FR, version « formation en entreprise »

Copie de `videos_fr/`, retouchée pour un public qui veut **apprendre Metabase**, sans les éléments propres à une
chaîne YouTube ou à un lancement de version. **Les originaux de `videos_fr/` ne sont pas modifiés.**

Les explications sur les fonctions **Pro / Enterprise** sont gardées à dessein dans la playlist Intermédiaire (mentions
« avec Metabase Pro »). La playlist **Débutant** n'en contient plus ; l'**Avancé** n'en garde qu'un avertissement
(Avancé 02 : le réglage « Bloqué » des droits SQL, en Pro et Enterprise). Bibliothèque, Studio de données et
transformations en Python ont été retirés de l'Avancé le 2 décembre 2026, et la conversion d'un modèle en transformation
(Pro et Enterprise) n'est pas montrée dans l'Avancé 10.

## Mise à jour de la playlist Débutant (décembre 2026)

Après visionnage, la playlist Débutant passe de 25 à **21 vidéos** (détail par vidéo et rapports des sessions :
[maj_debutant/](maj_debutant/), consigne : [maj_debutant/CONSIGNE.md](maj_debutant/CONSIGNE.md)) :

- **Ouverture** : « Metabase en 2 minutes » et « Démo Metabase en 5 minutes » fusionnées en une seule vidéo,
  « Metabase en 3 minutes : des données au tableau de bord partagé » (nouvelle prise, nouvelle voix).
- **Supprimées** : « Graphique en barres épuré » (doublon de « Graphique en barres »), « Filtre booléen sur un tableau de
  bord », « Lien public ».
- **Refaites** : « Trouver ses données » (version communautaire, sans Pro / Enterprise, déplacée en fin de playlist),
  « Graphique en anneau » et « Exporter les données » (en horizontal 1920×1080), « Concepts clés » et « Cartes
  d'indicateurs » (gestes plus lents), « Enregistrer une question dans un tableau de bord » et « Regroupement temporel »
  (nouveau script).
- **Retouchées** : fins coupées après le dernier message, passages trop rapides ralentis (mesure du curseur sur toutes les
  vidéos), « Est » prononcé comme le verbe, plus de mention des expressions personnalisées dans « Poser une question »,
  SSO retiré de « Abonnement », accroche de « Choisir le bon graphique ».
- **Logo** : le motif de points des cartes était inventé ; il est remplacé partout par le vrai logo Metabase.
- **Carte de fin** « Merci d'avoir regardé ! » (logo Metabase) à la fin de chaque vidéo, 1 s après le dernier mot
  (`outils/montage/carte_fin/`).

## Refonte de décembre 2026 (playlist Intermédiaire, puis intégration des trois playlists)

Après visionnage de la playlist Intermédiaire, ses retours vidéo par vidéo ([REFONTE_2026-12.md](REFONTE_2026-12.md) §2)
ont été traités par des sessions de refonte, puis audités ; l'intégration a assemblé les trois playlists (plan :
[_refontes/PLAN_INTEGRATION.md](_refontes/PLAN_INTEGRATION.md), rapport : [integration/RAPPORT.md](integration/RAPPORT.md),
contrôles : [integration/controles.md](integration/controles.md)) :

- **Refaites** : Expressions personnalisées (fusion des anciennes 02 et 03), Modèles (refonte didactique), Tableaux de bord
  interactifs (reprend « Comportement au clic », supprimée), Événements ; **créée** : Personnaliser un graphique (Débutant).
- **Passées en Débutant** : Documents (refaite), Mode Recherche de l'IA (partage ajouté), Importer un fichier Excel ou CSV
  (sans administration) ; **passée en Avancé** : De Power BI à Metabase, en bonus de fin.
- **Remontées ou retouchées** : Fonction if et case (raccourci montré), Graphiques trompeurs (passage dans l'interface),
  Éditeur de colonne calculée (renommée), Comprendre ce qu'est une jointure (renommée, réplique refaite), fins coupées de
  Réutiliser ses agrégations, Jointure sur une expression, Métriques, Combiner des graphiques ; ordre Infobulles, Mettre en
  valeur une barre, Année sur l'autre, Figer.
- **Habillage commun** : chaque vidéo s'ouvre sur sa miniature (titre, pastille de sa playlist ; PNG 1280×720 dans
  [miniatures/](miniatures/)) et finissait sur la même carte « Merci d'avoir regardé ! » (remplacée le 3 décembre par la
  fin animée, voir ci-dessous).
- **Son** : toutes les vidéos sont en stéréo, à −16 LUFS.
- Détail par vidéo (fiche, audit, RETEX) : section « Refonte de décembre 2026 » de [RETOUCHES.md](RETOUCHES.md).

## Fusion du 3 décembre 2026 (refonte de l'Avancé, fin animée)

Deux sessions avaient refait les playlists en parallèle, à partir de deux états différents : la refonte ci-dessus, et une
session « Édition » partie de l'état du 24 novembre (branche `claude/bold-curie-xuhtul`), qui avait traité les retours
sur l'Avancé. La fusion garde la refonte (vidéos auditées et vérifiées) et y apporte le travail de l'Édition
(script : [integration/fusion_edition.py](integration/fusion_edition.py), RETEX §81-86) :

- **Avancé, 12 vidéos** : « Comment Metabase interroge votre base » refondue (blancs coupés, intonations reprises,
  nouvelle partie modèles ou transformations) ; **créée** : « Requêtes SQL : ordre des clauses, CTE, découpage » (n° 03) ;
  **fusionnées** : « Metabot et SQL » (anciennes Metabot + Générer du SQL, sans administration) et « Transformations »
  (anciennes 14 + 15, mode clair, sans Python ni fonction payante) ; **supprimées** : Connecter une base de données,
  Groupes et autorisations, Studio de données, Bibliothèque ; De Power BI à Metabase reste le bonus de fin (n° 12).
- **Débutant, 26 vidéos** : **créée** « Metabot dans Metabase : l'assistant IA qui prend le relais », juste après le mode
  Recherche de l'IA.
- **Intermédiaire** : inchangée (20 vidéos).
- **Fin animée** : toutes les vidéos finissent maintenant sur l'animation du logo Metabase (3,2 s, tirée de la fin de
  « Paramètres SQL » : fond uni puis logo en points), à la place de la carte « Merci d'avoir regardé ! »
  (`outils/montage/ajouter_fin.py --depuis-carte`) ; la miniature d'ouverture est gardée.
- **QA approfondie** des 4 vidéos Avancé apportées (01, 03, 10, 11), une session par vidéo : gestes ralentis, voix
  recalée, 1 bloquant corrigé (01), aucun crédit ElevenLabs ; rapports et écarts restants dans
  [qa-fusion-2026-12/](qa-fusion-2026-12/).
- **Logo** : le faux motif de points restait sur 4 cartes des vidéos apportées (titre et résumé de « Transformations »,
  résumés de « Metabot et SQL » et de Metabot Débutant) : remplacé par le vrai logo (`outils/montage/remplacer_logo.py`).

## Mises à jour du 9 décembre 2026 (fusionnées le 10 décembre)

Cinq sessions ont travaillé en parallèle à partir du même état ; leurs branches sont réunies par
[`integration/fusion_2026-12-10.py`](integration/fusion_2026-12-10.py) (chaque vidéo, miniature et description vient de
la branche qui l'a changée ; ordre, renvois « (Débutant, n° …) », `pourquoi.json` et `renommages.json` recalculés).

- **Débutant 06 (nouvelle place)** : « Importer un fichier Excel ou CSV dans Metabase : préparer ses données » (6:30),
  refaite et avancée de la fin de playlist à juste après « Résumer des données » — [RETEX §91](../docs/RETEX.md).
- **Débutant 16** « Filtres de tableau de bord Metabase : créer, relier et configurer » (5:45 → 7:04) : l'ancienne vidéo
  « Regroupement temporel » y devient une section (tour des 7 types de filtres, puis le filtre « Regroupement
  temporel ») et est **supprimée** — [maj_debutant/filtres-regroupement.md](maj_debutant/filtres-regroupement.md), RETEX §90.
- **Débutant 17** « Filtres Metabase à 3 niveaux : tableau de bord, section, question » (3:27) remplace « Filtres sur les
  cartes et les titres » (1:07) — [projet](../projets/filtres-tableau-section-question/README.md), RETEX §89.
- **Intermédiaire 01** « Expressions personnalisées » (7:13 → 7:18) : « trois types d'expressions personnalisées, trois
  endroits dans l'éditeur » (voix et diapositive) —
  [rapport](_refontes/expressions-personnalisees/retouche_trois_types.md), RETEX §87.
- **Intermédiaire 05** « Comprendre ce qu'est une jointure » (3:30 → 5:38) : section « types de jointure » (motion
  design + démo Metabase) — [rapport](_refontes/types-de-jointures/RAPPORT.md), RETEX §88.
- Débutant : 26 → **25 vidéos** ; les autres vidéos ne changent que de numéro.

## Retrait du 10 décembre 2026 (Intermédiaire : « Plusieurs regroupements par date »)

- **Intermédiaire, 19 vidéos** : « Plusieurs regroupements par date dans Metabase : année, mois, heure » (1:21) est
  **supprimée**. C'était une annonce de nouveauté (Metabase 51) dont la mention de nouveauté avait été retirée : il ne
  restait qu'une démonstration rapide sans le « pourquoi », « métrique » y désignait une simple agrégation juste après
  la vidéo Métriques, le graphique refait n'était pas celui présenté, et aucune autre vidéo n'y renvoyait. La
  comparaison d'une année sur l'autre est traitée dans « Graphique d'une année sur l'autre dans Metabase avec Offset ».
- Les anciennes 10 → 20 deviennent 09 → 19 (vidéos et miniatures) ; la 08 « Métriques » conseille maintenant
  « Infobulles personnalisées » ; renvois « (Intermédiaire, n° …) », `pourquoi.json` et `renommages.json` mis à jour
  ([`integration/retrait_inter09.py`](integration/retrait_inter09.py)).
- La traduction d'origine reste dans `videos_fr/` et le projet dans
  [`projets/new-in-metabase-51-multiple-time-breakouts/`](../projets/new-in-metabase-51-multiple-time-breakouts/README.md) :
  rien n'est perdu si on veut la remettre.
- Seule perte de contenu : la carte de chaleur « jour de la semaine × heure de la journée » (tableau croisé et mise en
  forme conditionnelle), montrée nulle part ailleurs.

## Déplacement du 10 décembre 2026 (« Figer lignes et colonnes » → Débutant 12, nouveau titre)

- **Nouveau titre** : « Tableaux et graphiques lisibles dans Metabase : 2 réglages d'affichage » (ancien : « Figer
  lignes et colonnes, séparer les séries dans Metabase »). L'ancien titre listait deux noms de réglages sans dire à quoi
  ils servent, et « séparer les séries » ne correspond pas au libellé à l'écran (« Empiler les séries »). Le titre
  d'abord retenu, « Tableaux et graphiques plus lisibles… », faisait 75 caractères (règle : 70 au plus) : « plus » retiré.
- **Nouvelle place** : **Débutant, n° 12**, juste après la 11 « Personnaliser un graphique Metabase » (même geste roue
  dentée → Affichage ; la 11 ne montre ni Figer, ni Empiler les séries en panneaux séparés) et juste avant le Tableau
  croisé dynamique. Ses seuls prérequis sont Débutant (graphique en barres, n° 08 ; Personnaliser, n° 11).
- **Renumérotations** : Débutant 12 → 25 deviennent 13 → 26 (26 vidéos) ; Intermédiaire 13 → 19 deviennent 12 → 18
  (18 vidéos), vidéos et miniatures. Description réécrite (accroche sur le bénéfice, « Empiler les séries » distingué des
  barres empilées) ; la Débutant 11 conseille maintenant cette vidéo, l'Intermédiaire 11 « Année sur l'autre » conseille
  les Cartes géographiques ; renvois « (Débutant / Intermédiaire, n° …) », `pourquoi.json`, `renommages.json` et
  `_refontes/titres_miniatures.json` mis à jour par
  [`integration/deplacer_figer_debutant12.py`](integration/deplacer_figer_debutant12.py).
- **Refait** : la miniature (pastille « Débutant », titre « Tableaux et graphiques / plus lisibles », même vignette
  qu'avant) et **l'ouverture seule** de la vidéo (2,1 s de miniature + fondu 0,4 s vers la 1re image du contenu, à
  2,50 s ; le reste de la vidéo, réencodé, est identique image pour image, son copié sans réencodage, même durée 1:10,
  fin animée intacte). Aucune nouvelle prise, aucun crédit ElevenLabs.

## Déplacement du 10 décembre 2026 (2) : « Graphiques trompeurs » en dernière place de l'Intermédiaire

- « Graphiques trompeurs : 6 pièges à éviter et les corriger dans Metabase » passe de l'Intermédiaire 15 au **n° 18,
  dernière vidéo de la playlist**. C'est une vidéo surtout conceptuelle (≈ 8 min sur les 6 pièges ; le passage dans
  Metabase ne commence qu'à ~8:04) qui vaut pour tout ce qui a été vu, tableaux de bord compris. Elle vient après
  « Combiner des graphiques », qui apprend à faire un graphique barres + courbe à deux axes, dont elle montre les dangers,
  et clôt la playlist par l'esprit critique avant l'Avancé.
- Fin de playlist : 12 Cartes géographiques, 13 Sankey, 14 Boîte à moustaches, 15 Combiner des graphiques, 16 Tableaux
  de bord interactifs, 17 Événements, 18 Graphiques trompeurs (vidéos et miniatures renumérotées ; les miniatures ne
  portent pas de numéro : pas de nouveau rendu). Vidéos suivantes conseillées : Boîte à moustaches → Combiner ;
  Événements → Graphiques trompeurs ; Graphiques trompeurs → Avancé 01. `pourquoi.json` (Graphiques trompeurs clôt
  la playlist, plus Événements), `renommages.json` : [`integration/deplacer_trompeurs_inter18.py`](integration/deplacer_trompeurs_inter18.py).
  Aucun nouveau rendu, aucun crédit ElevenLabs.

## Ajout du 10 décembre 2026 : « Visualiser autrement » en Débutant 17

- **Nouvelle vidéo Débutant n° 17** « Visualiser autrement dans Metabase : une question, plusieurs vues » (1:03),
  juste après « Enregistrer une question dans un tableau de bord Metabase » (même mode édition) et avant les filtres
  de tableau de bord. C'est la **1re partie** de l'Intermédiaire 15 « Combiner des graphiques dans un tableau de bord
  Metabase », qui mélangeait trois démonstrations du même outil sans jamais le nommer : depuis le tableau de bord, en mode
  édition, « Visualiser autrement » change le type d'une carte (aires, courbe, camembert) et retire une dimension, sans
  modifier la question ni en créer une nouvelle ; un clic sur le titre de la carte montre ensuite la question d'origine,
  toujours en barres.
- **Nouvelle prise** plutôt qu'un remontage (vidéo d'origine regardée image par image) : l'entrée en mode édition n'y
  était pas montrée, l'interface était rétrécie dans le cadre, chaque vue passait par « Dupliquer », les colonnes étaient
  en anglais et rien ne montrait que la question restait intacte. Projet
  [`projets/une-question-plusieurs-vues/`](../projets/une-question-plusieurs-vues/README.md), Metabase 0.65.9.2,
  voix Clémence (12 répliques, 545 caractères, ≈ 541 crédits ElevenLabs), QA indépendante : livrable.
- Les Débutant 17 → 26 deviennent 18 → 27 (vidéos et miniatures) ; la 16 conseille maintenant cette vidéo ; renvois,
  `pourquoi.json`, `renommages.json`, `_refontes/titres_miniatures.json` :
  [`integration/ajouter_visualiser_debutant17.py`](integration/ajouter_visualiser_debutant17.py).
- **L'Intermédiaire 15 n'est pas modifiée** : elle reste en place jusqu'à son remplacement par une vidéo « combiner des
  séries » (autre session) ; l'entonnoir est abandonné.

## Productions du 10 décembre 2026 (soir) : six vidéos en playlist, deux remplacées

Toutes en voix Clémence (ElevenLabs `eleven_v4`), habillées (miniature d'ouverture, carte et fin animée communes),
QA indépendante faite ; script [`integration/integrer_productions_2026-12-10.py`](integration/integrer_productions_2026-12-10.py)
(vidéos et miniatures renumérotées, « Vidéo suivante conseillée » des voisines, renvois, prérequis, `pourquoi.json`,
`renommages.json`, `_refontes/titres_miniatures.json`).

- **Débutant 06** « Types de colonnes dans Metabase : type de données et type sémantique » (2:45, création,
  [`projets/types-de-colonnes/`](../projets/types-de-colonnes/README.md)) : juste après Filtrer et Résumer, dont elle
  explique pourquoi les options changent d'une colonne à l'autre ; prépare l'import CSV (06 → 07).
- **Débutant 24** « Collections et droits Metabase : ranger et partager son travail » (2:58, création, point de vue
  utilisateur, `projets/droits-utilisateur-collections/`) : clôt le bloc « partager » après l'Alerte ; Documents → 25.
- **Intermédiaire 14** « Carte arborescente dans Metabase : la part de chaque élément d'un tout » (3:21, création,
  [`projets/carte-arborescente/`](../projets/carte-arborescente/README.md)) : après Sankey ; Boîte à moustaches → 15.
- **Intermédiaire 16** « Répartition et total sur un même graphique Metabase, sans SQL » (4:06, création,
  `projets/combiner-series-sans-sql/`) **remplace** « Combiner des graphiques dans un tableau de bord Metabase » :
  barres empilées par catégorie + courbe du total sur l'axe de droite, par « Visualiser autrement » puis par SumIf et
  Distinct dans une seule question. L'ancienne vidéo est retirée (sa 1re partie est la Débutant 18 « Visualiser
  autrement », l'entonnoir est abandonné).
- **Intermédiaire 17 et 18** « Explorer et filtrer un tableau de bord Metabase : clic et filtres liés » (5:29) et
  « Naviguer entre tableaux de bord Metabase : de la liste à la fiche » (3:01) **remplacent** « Tableaux de bord
  interactifs Metabase : explorer, filtrer, naviguer », coupée en deux par remontage (sans nouvelle prise, 8 courtes
  répliques nouvelles ; `projets/interactive-dashboards-in-depth/en_deux/RAPPORT.md`).
- Événements → 19, Graphiques trompeurs → 20. Débutant 29 vidéos, Intermédiaire 20, Avancé 12 : **61 vidéos**.
- **Intermédiaire 06** « Jointure sur une expression personnalisée dans Metabase » remplacée par le remontage sans la
  démonstration de la constante « 1 = 1 » (commit deab66e, `montage.coupes`), rehabillé.
- Crédits ElevenLabs de la soirée : ≈ 2 780 (carte arborescente) + ≈ 3 610 (répartition et total) + ≈ 680
  (interactifs) + ≈ 2 140 (types de colonnes) + ≈ 2 290 (collections et droits) ; compteur à ≈ 125 000 / 131 000,
  réinitialisation le 17 décembre 2026.

## Retrait du 11 décembre 2026 (Avancé : « De Power BI à Metabase »)

- **Supprimée** : « De Power BI à Metabase : retrouver vos habitudes étape par étape » (Avancé 12, 7:11), **jugée
  inutile par l'utilisateur, 11 déc. 2026**. C'était la dernière vidéo de la playlist : aucune autre n'est renumérotée.
- **Avancé, 11 vidéos** (46:42) ; la 11 « Transformations Metabase » devient la dernière vidéo du parcours ; la
  description de la playlist ne cite plus le bonus Power BI ; `pourquoi.json` et `renommages.json` mis à jour
  ([`integration/retrait_avance12.py`](integration/retrait_avance12.py)). Aucun rendu, aucun crédit ElevenLabs.
- La traduction d'origine reste dans `videos_fr/` et le projet dans
  [`projets/from-power-bi-to-metabase/`](../projets/from-power-bi-to-metabase/) : rien n'est perdu si on veut la remettre.

## Intégration du 12 décembre 2026 : livraisons des 10, 11 et 12 décembre (61 → 59 vidéos)

Seize livraisons, prises **telles que livrées** (aucun rendu, aucun crédit ElevenLabs à l'intégration) ; script
[`integration/integrer_productions_2026-12-12.py`](integration/integrer_productions_2026-12-12.py) (fichiers et
miniatures, « À voir avant » reconstruit depuis les prérequis, « Vidéo suivante conseillée » = vidéo suivante du
parcours, renvois et titres remplacés partout, `renommages.json`, `pourquoi.json`, `_refontes/titres_miniatures.json`).
Rapport : [`../projets/_integration/2026-12-12/RAPPORT.md`](../projets/_integration/2026-12-12/RAPPORT.md).

- **Débutant (29)** : 18 « Visualiser autrement » ouverture en motion design (1:03 → 1:23) ; 19 **« Filtres de
  tableau de bord Metabase : les 7 types, créer et relier »** (version longue, 7:04 → 8:33, nouvelle miniature).
- **Intermédiaire (20)** : 05 **« Jointures Metabase : relier plusieurs tables et choisir le bon type »** (refonte,
  4:58) absorbe « Jointure sur une expression personnalisée dans Metabase », **retirée** ; Modèles 07 → 06 ;
  07 **nouvelle** « Métadonnées d'un modèle Metabase : noms, descriptions et types » (2:21) ; 08 **« Métriques
  Metabase : créer, réutiliser et ventiler un calcul officiel »** (refonte, 4:59) ; 16 **« Graphique complexe dans
  Metabase : au-delà du graphique combiné »** (ouverture refaite, 4:33) ; 17 **« Filtrage croisé et filtres liés dans
  un tableau de bord Metabase »** (4:32) **remplace** « Explorer et filtrer un tableau de bord Metabase ».
- Fin animée commune posée à l'intégration (`ajouter_fin.py --depuis-carte`) sur Intermédiaire 05, 07, 08 et Avancé 06, 07,
  livrées avec l'ancienne carte fixe.
- **Avancé (10)** : 01 motion design refait (même durée) ; 02 Éditeur SQL corrigé (1:22) ; 03 **nouvelle** « Les
  briques du SQL dans Metabase : WHERE, GROUP BY, JOIN, CASE WHEN » (3:48) ; 04 Requêtes SQL allégée (6:19) ;
  05 **« Filtres de champ et regroupement temporel en SQL dans Metabase »** (8:24, fusion : « Regroupement temporel en
  SQL » **retirée**) ; 06 **« Paramètres SQL simples dans Metabase : listes, filtres facultatifs, IN »** (7:55, fusion :
  « Variable SQL à plusieurs valeurs avec IN » **retirée**) ; 07 Relier un filtre de tableau de bord (allégée +
  regroupement temporel, 5:20) ; 08 **« Extraits SQL Metabase : écrire une fois, réutiliser partout »** (refaite, 2:54) ;
  09 Metabot et SQL ; 10 Transformations (ouverture enrichie, 4:06).

## Reprise et déplacement du 14 décembre 2026 : le mode Recherche passe en Intermédiaire

L'intégration du 12 décembre (branche `claude/integration-12-decembre`) n'avait jamais été fusionnée dans `main` ; elle est
reprise telle quelle (59 vidéos, dont l'Intermédiaire corrigé : Jointures 05 sans la démo « 1 = 1 »), puis :

- **Mode Recherche** : « Mode Recherche de Metabase : l'IA explique une hausse, et on partage » s'appuyait sur deux notions
  vues seulement en Intermédiaire (les métriques, n° 08, et les événements, n° 19), et l'événement « Nouvelle grille
  tarifaire » qu'elle superpose est celui que la vidéo Événements crée. Elle passe de **Débutant 26 à Intermédiaire 20**,
  juste après Événements ; « Graphiques trompeurs » (20 → 21) reste la vidéo de clôture :
  [`integration/deplacer_recherche_2026-12-14.py`](integration/deplacer_recherche_2026-12-14.py).
  - Ouverture de la vidéo (2,5 premières secondes) et miniature refaites avec la pastille « Intermédiaire » (2 points) ;
    le reste de l'image est réencodé à l'identique (PSNR moyen 63,7 dB), le son est copié tel quel.
  - « À voir avant » : Métriques (Intermédiaire 08) et Événements (Intermédiaire 19).
  - Débutant : 29 → **28 vidéos** (Metabot, Trouver ses données, Raccourcis : 27 → 29 deviennent 26 → 28) ;
    Intermédiaire : 20 → **21 vidéos**.
- **Fiches** retouchées, vidéos inchangées ([`integration/retouches_fiches_2026-12-14.py`](integration/retouches_fiches_2026-12-14.py)) :
  lien vers l'article Metabase sur Markdown (Débutant 16, qui montre une carte de texte en Markdown) ; « À voir avant »
  d'Avancé 10 Transformations : Metabase et votre base (01) et Requêtes SQL (04) au lieu de Paramètres SQL simples.
  Débutant 08 « Choisir le bon graphique » annonçait un PDF à télécharger, sans lien dans la fiche : mentions retirées le
  même jour (mini-ajustements, ci-dessous).
- **Avancé 08** « Extraits SQL Metabase » : carte de renvois retirée (« Filtre de champ. Paramètres simples. Filtre de
  tableau de bord. Chacun a sa vidéo dans cette playlist. Prochaine vidéo, Metabot et SQL. ») ; coupe à 159,3 s, 1,1 s
  après « Chaque requête règle les siens. », puis fin animée commune (`ajouter_fin.py --coupe 159.3`) ; 2:54 → 2:42,
  −16,2 LUFS ; aucun crédit ElevenLabs (branche `claude/avance08-coupe-240`).
- **Avancé 10** « Transformations Metabase » : passage « partir d'un modèle » ajouté à 2:06, entre la question sur
  `commandes_nettoyees` et « Enchaînons… » (22,7 s, 4 répliques) : « Nouveau » → « Constructeur de requêtes » → le modèle
  « Commandes avec catégorie » comme source, sans recopier son SQL ; le modèle reste en place. Metabase v0.65.8 rejoué
  (édition libre : la conversion automatique, réservée à Pro et Enterprise, n'est ni montrée ni citée) ; insertion à
  l'image près dans un silence, entre deux fondus (`projets/transformations-avance/modele/`) ; 4:06 → 4:29, −16,4 LUFS ;
  285 caractères ElevenLabs, [RETEX §122](../docs/RETEX.md) (branche `claude/avance10-modele-transformation`).
  Récapitulatif final inchangé.
- **Intermédiaire 05** « Jointures Metabase : relier plusieurs tables et choisir le bon type » (4:58 → 5:35) : section
  « ne garder que les colonnes utiles » (37 s, Metabase 0.65.6.1 rejoué, faite ce matin pour l'ancienne 05) reportée à la fin
  de la démo des 4 types, avant « Allons plus loin » ; image et voix reprises, fondu vers la carte recalculé, aucune
  nouvelle voix — [rapport](_refontes/types-de-jointures/RAPPORT_colonnes_refonte.md), RETEX §120 (branche
  `claude/inter05-jointures-colonnes`).
- **Transcriptions** de l'audio livré des 59 vidéos : [`integration/transcriptions_2026-12-14/`](integration/transcriptions_2026-12-14/).

### Mini-ajustements du 14 décembre

Les vidéos ne parlent plus des autres vidéos (modèle : Avancé 08 ci-dessus). Coupes seulement, aucun crédit ElevenLabs :
[`integration/mini_ajustements_2026-12-14.py`](integration/mini_ajustements_2026-12-14.py) (instants, phrases retirées)
et [`.json`](integration/mini_ajustements_2026-12-14.json) ; fiches :
[`integration/fiches_mini_ajustements_2026-12-14.py`](integration/fiches_mini_ajustements_2026-12-14.py).
Fin de vidéo : coupe 1,0 s après la fin réelle du dernier mot gardé (enveloppe RMS 10 ms), voix coupée dans le silence
qui suit, dernière image propre tenue quand une carte « À suivre » apparaît juste après, puis fin animée commune
(`ajouter_fin.py --coupe`). Milieu de vidéo : image + son là où l'image est fixe (`retoucher.py`, `intervalles`), voix
seule là où elle bouge. Chaque raccord : captures, sonie, Whisper sur les dernières secondes gardées — [RETEX §121](../docs/RETEX.md).

| Vidéo | Retiré | Durée |
| --- | --- | --- |
| Débutant 08 « Choisir le bon graphique » | « , téléchargeable en PDF » (23,3 s) ; « Téléchargez le PDF, et » (fin) : reste « Il en existe bien d'autres. À vos graphiques ! » (voix seule pendant le trajet du curseur vers le bouton PDF, qui reste à l'image) | 4:47 → 4:44 |
| Débutant 16 « Créer un tableau de bord » | « Pour créer une question, voyez notre vidéo dédiée. » (85,3 s, image fixe) | 6:03 → 5:58 |
| Débutant 26 « Metabot » | « Et pour le SQL, rendez-vous dans la playlist avancée. » (fin) et la ligne « Pour le SQL : playlist Avancé » du résumé | 2:48 → 2:44 |
| Intermédiaire 17 « Filtrage croisé » | « C'est la vidéo suivante. » (262,8 s, image fixe) ; pastille « À suivre : naviguer entre tableaux de bord » du résumé (2e passe) | 4:32 → 4:31 |
| Débutant 23 « Alerte » (2e passe) | pastille « Voir aussi : Abonnements aux tableaux de bord » du résumé (renvoi vers la vidéo Abonnement d'après `projets/create-an-alert/storyboard.json`) ; « voyez les abonnements » (la fonction) gardé | 1:20 → 1:20 |
| Avancé 01 « Metabase et votre base » | « À bientôt ! » (fin) | 7:07 → 7:06 |
| Avancé 02 « Éditeur SQL » | « La suite. Les briques du SQL. » et la carte « À suivre » (fin) | 1:22 → 1:18 |
| Avancé 03 « Les briques du SQL » | carte « Pour le principe des jointures… Playlist Intermédiaire » et « Tout est détaillé dans la vidéo sur les jointures, playlist intermédiaire. » (136,4 s, fondu de 0,3 s vers l'éditeur) ; « Vidéo suivante, Requêtes SQL dans Metabase… » et sa carte (fin) | 3:48 → 3:36 |
| Avancé 05 « Filtres de champ et regroupement temporel » | « C'est la vidéo suivante. Puis on relie ces variables à un filtre de tableau de bord. » et le bloc « À suivre » du résumé (fin) ; « Quand le filtre ne porte pas sur une vraie colonne… on prend un paramètre simple. » est gardé (intonation finale) | 8:24 → 8:19 |
| Avancé 06 « Paramètres SQL simples » | « Dans la vidéo suivante, on relie ces questions SQL à un filtre de tableau de bord. » (fin) | 7:55 → 7:49 |
| Avancé 07 « Relier un filtre de tableau de bord » | « Prochaine vidéo, les extraits SQL. À bientôt ! » (fin) | 5:20 → 5:15 |

- Gardés : les ouvertures de l'Avancé 06 (« Dans la vidéo précédente… ») et de l'Avancé 07 (« …vu dans les deux vidéos
  précédentes »), exactes, et qu'on ne peut changer sans nouvelle voix. Non touchées : Intermédiaire 05 et Avancé 10
  (autres sessions).
- Fiches, vidéos inchangées : Intermédiaire 03 « Fonction if » reprend l'exemple de classement de l'Intermédiaire 01 ;
  Débutant 03 : l'éditeur graphique s'appelle aussi « constructeur de requêtes » ou « éditeur de notebook » selon les
  menus (`i18n/metabase-v0.65.9.4/fr.json`).
- 2e passe : les deux pastilles de renvoi restées à l'écran (Intermédiaire 17, Débutant 23) sont recouvertes par la même
  zone prise sur une image d'avant leur apparition (fond fixe, écart au bord ≤ 2 à 7 niveaux) ; la pastille restait
  jusque dans le fondu vers la fin animée, donc la fin est refaite (dernière image tenue 0,45 s, `ajouter_fin.py --coupe`,
  même durée). Débutant 08 : le blanc de 1,8 s avant « À vos graphiques ! » est gardé, le curseur bouge à chaque image
  de 278,40 à 279,73 s (seuls 0,28 s avant et 0,14 s après sont fixes) : une coupe le ferait sauter.
- Salutations (« Bonjour à tous », « Salut à tous », « bon retour ») et autoréférences (« Dans cette vidéo ») gardées.
- Transcriptions des 11 vidéos refaites ([`transcrire.py`](integration/transcriptions_2026-12-14/transcrire.py)).

**3e passe** (relecture QA des 59 transcriptions, base `b1e7fc80`) :

| Vidéo | Retiré | Durée |
| --- | --- | --- |
| Débutant 12 « Personnaliser un graphique » | « Notre vidéo Camembert lisible dans Metabase détaille ses réglages. » (414,8 s ; voix seule pendant la fermeture de la fenêtre « Enregistrer », puis image + son) | 7:41 → 7:36 |
| Débutant 15 « Cartes d'indicateurs » | « À suivre. Notre vidéo « Créer un tableau de bord ». » (fin ; coupe avant le zoom arrière, pas de carte à l'image) | 1:50 → 1:45 |
| Débutant 16 « Créer un tableau de bord » | « Nous en reparlerons dans une autre vidéo. » (220,6 s, image fixe) | 5:58 → 5:56 |
| Avancé 04 « Requêtes SQL » | « C'est l'objet de la vidéo Métadonnées d'un modèle Metabase. » et la pastille « ▶ Intermédiaire : … » de la diapositive (apparue à 351,33 s) : diapositive sans pastille tenue 0,8 s, fondu de 0,3 s vers le résumé | 6:19 → 6:14 |
| Avancé 07 « Relier un filtre de tableau de bord » | « Par exemple, » et 3,7 s de silence sur la requête d'entonnoir (122,9-126,9 s) : fondu de 0,3 s de la diapositive vers la requête en cours de saisie | 5:15 → 5:11 |

- **Refusées (intonation suspendue)** : Débutant 16 « On peut ajouter des filtres, comme lieu, on y reviendra. » —
  « lieu » finit en montée (178 → 340 Hz), alors que « On y reviendra. » descend à 157 Hz ; Avancé 07 « …une variable
  de regroupement temporel vue dans la vidéo sur les filtres de champ. » — « temporel » remonte de 162 à 258 Hz (la
  phrase continue), « champ. » descend à 150 Hz. Ces deux renvois restent ; il faudrait une nouvelle voix.
- Fiches : Débutant 09 (« repérer l'option ligne d'objectif » : elle reste désactivée à l'image) ; Débutant 23 (ligne
  d'objectif réglée dans Débutant 12 à 4:04, note et prérequis) ; Débutant 24 (collection personnelle visible aussi par
  les administrateurs) ; Intermédiaire 02 (complément express de l'01 : touche Tab, fonctions de conversion) ;
  Intermédiaire 03 (« l'idée du classement ») ; Intermédiaire 07 (modèle SQL, correspondance des colonnes, droits) ;
  Intermédiaire 20 (métriques préparées pour la démonstration) ; Débutant 05 et Intermédiaire 19 (commandes jusqu'en
  2029) ; Intermédiaire 21 (nuance le conseil du Débutant 08 sur les barres empilées) ; prérequis de Débutant 03 (→ 02),
  22 (→ 21), Intermédiaire 16 (+ Débutant 18), Avancé 10 (+ Avancé 05) ; description de la playlist Débutant
  (raccourcis clavier).

## Playlists

Les 59 vidéos sont rangées en **trois playlists YouTube**, dans l'ordre d'apprentissage, et renommées
`NN - Titre YouTube.mp4` (NN = rang dans la playlist). Le classement, les titres et les descriptions prêtes à coller
sont dans [PLAYLISTS.md](PLAYLISTS.md) et [playlists.json](playlists.json).

| Dossier | Playlist | Vidéos | Durée |
| --- | --- | --- | --- |
| [1-debutant/](1-debutant/) | Débutant | 28 | 96:41 |
| [2-intermediaire/](2-intermediaire/) | Intermédiaire | 21 | 89:29 |
| [3-avance/](3-avance/) | Avancé | 10 | 50:19 |

Les anciens noms (`… - FR (doublage Clémence).mp4`) figurent dans le tableau de PLAYLISTS.md ; [RETOUCHES.md](RETOUCHES.md)
renvoie chaque vidéo retouchée vers son fichier actuel.

## Ce qui a été retiré

- **Versions et nouveautés** : « Nouveautés de Metabase 54 », « Depuis Metabase 56 », « Une pépite, arrivée avec Metabase 51 »,
  « Désormais… », cartes de titre « Nouveau dans Metabase 53 / 56 », « Nouveautés de Metabase 55 ».
- **Appels à l'action YouTube** : « un pouce », « abonnez-vous », « en commentaire », « lien en description »,
  « à bientôt dans la prochaine vidéo », écrans de fin « Abonnez-vous ».
- **Voix de l'éditeur** : « Chez Metabase, nous sommes ravis… », « Nous avons hâte de voir… », « faites-nous part de vos retours ».
- **Offre Metabase Cloud** : bonus Google Sheets (réservé au Cloud) de la vidéo CSV, « avec une offre Metabase Cloud… ».
- **Renvoi vers une vidéo qui n'existe pas** : « Intégrer : une vidéo y sera consacrée ».

## Comment

Retouche légère des vidéos déjà rendues, avec `outils/montage/retoucher.py`, sans refaire la prise :

- **couper** : le passage est retiré (image et son) quand l'image ne bouge pas ; sinon seule la voix est retirée et
  l'image reste, avec un court silence ;
- **remplacer** : nouvelle réplique de Clémence (ElevenLabs `eleven_v4`, même voix), calée au même instant et au même
  volume ; si elle est nettement plus courte et que l'image est fixe, l'excédent est retiré ;
- **masquer / incruster** : texte « Abonnez-vous » effacé des écrans de fin, cartes de titre et de section
  régénérées avec le même code et les mêmes polices, sans version ; les 9 écrans de fin au gabarit YouTube (rond et
  cadres vides) remplacés par une carte « Merci d'avoir regardé ! » avec le logo.

## Vidéos retouchées

67 vidéos : **31 retouchées**, 36 copiées à l'identique depuis `videos_fr/`. Le détail (passage, opération, nouvelle
réplique, durée avant → après) est dans [RETOUCHES.md](RETOUCHES.md) ; la liste des retouches demandées dans
[retouches.json](retouches.json).

Six vidéos ont été **renommées** lors de la retouche (titre sans version), puis toutes ont pris leur titre de playlist :

| Avant (`videos_fr/`) | Après (retouche) | Fichier actuel |
| --- | --- | --- |
| Nouveautés de Metabase 54 - éditeur d'expressions et nouvelles fonctions | L'éditeur d'expressions et ses fonctions | [02 - Éditeur de colonne calculée Metabase - fonctions et autocomplétion](2-intermediaire/02%20-%20%C3%89diteur%20de%20colonne%20calcul%C3%A9e%20Metabase%20-%20fonctions%20et%20autocompl%C3%A9tion.mp4) |
| Nouveautés de Metabase 55 - de nouvelles façons de visualiser | Modifier et combiner les graphiques d'un tableau de bord | [16 - Graphique complexe dans Metabase - au-delà du graphique combiné](2-intermediaire/16%20-%20Graphique%20complexe%20dans%20Metabase%20-%20au-del%C3%A0%20du%20graphique%20combin%C3%A9.mp4) |
| Nouveautés de Metabase 56 - filtres sur les cartes et les titres | Filtres sur les cartes et les titres | [20 - Filtres Metabase à 3 niveaux - tableau de bord, section, question](1-debutant/20%20-%20Filtres%20Metabase%20%C3%A0%203%20niveaux%20-%20tableau%20de%20bord,%20section,%20question.mp4) |
| Nouveautés de Metabase 51 - regroupement temporel dans les tableaux de bord | Regroupement temporel dans les tableaux de bord | [19 - Filtres de tableau de bord Metabase - les 7 types, créer et relier](1-debutant/19%20-%20Filtres%20de%20tableau%20de%20bord%20Metabase%20-%20les%207%20types,%20cr%C3%A9er%20et%20relier.mp4) |
| Nouveautés de Metabase 53 - enregistrer des questions dans les tableaux de bord | Enregistrer des questions dans les tableaux de bord | [17 - Enregistrer une question dans un tableau de bord Metabase](1-debutant/17%20-%20Enregistrer%20une%20question%20dans%20un%20tableau%20de%20bord%20Metabase.mp4) |
| Améliorations des visualisations | Figer les lignes et séparer les séries | [13 - Tableaux et graphiques lisibles dans Metabase - 2 réglages d'affichage](1-debutant/13%20-%20Tableaux%20et%20graphiques%20lisibles%20dans%20Metabase%20-%202%20r%C3%A9glages%20d'affichage.mp4) |

## Contrôles faits

- Transcription Whisper de chaque passage retouché dans la vidéo finale : aucun des mots visés (version, nouveauté,
  abonnez-vous, pouce, commentaire, description, Metabase Cloud…) n'est plus entendu, et chaque nouvelle réplique est reconnue.
- Volume : −16 LUFS sur toutes les vidéos, comme avant ; chaque nouvelle réplique est calée au niveau de la phrase qu'elle remplace.
- Images vérifiées aux points de coupe, sur les cartes de titre et de section corrigées et sur les écrans de fin.
- Glossaire : les phrases réécrites n'ajoutent aucun avertissement (`glossaire.py verifier`).

## Écarts connus

- Là où l'image bougeait, la voix est retirée mais l'image reste : court silence de 0,7 à 3 s (001, 007, 027, 033, 036,
  054, 077, 082).
- Les mentions « Pro / Enterprise » sont volontairement conservées dans les playlists Intermédiaire et Avancé ; la playlist
  Débutant n'en contient plus aucune (mise à jour de décembre 2026).
