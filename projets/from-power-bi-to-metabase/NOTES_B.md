# Partie B (207,93 → 344,1 s) : notes du scénario

Fichier : `scenes_b.js`. Instance de mise au point : mb2 (port 3002), dossier `travail/from-power-bi-to-metabase/scen_B/`.
Instants : `storyboard.actions` (t_arrivee / t_clic), recontrôlés à 4 i/s sur l'original pour M3 251,5 → 257,5 et
M4 293,5 → 308,5 et 330,5 → 344. Essais `--debug` d01 → d07 ; d06 (`--explore`) et d07 = version finale, TERMINÉ deux fois de
suite, compte neuf + `--reset` avant chaque. Deux prises de contrôle fenêtrées (`--record` sur un Xvfb privé :92,
`raw_b.mkv`, `raw_b2.mkv` dans scen_B), images vérifiées aux instants clés.

## Plage et coupes
| Segment storyboard | Intervalle | Ce que fait `scenes_b.js` |
|---|---|---|
| 7 → 8 carte « How to select and customize a visualization » | 207,93 → 211,57 | fenêtre couverte à 208,167 : mise en place sous la carte (`b_vers_m3`) |
| 9 Power BI n°3 | 211,57 → 234,2 | rien à l'écran ; curseur au repos (240, 824) |
| 10 **M3** | 234,2 (fondu → 234,67) → 259,07 | `b_m3_type`, `b_m3_format`, `b_m3_libelles` |
| 11 carte « Calculations » + 12 Power BI n°4 | 259,07 → 285,37 | rectangle plein à 259,6 : mise en place du notebook (`b_vers_m4`) |
| 13 **M4** | 285,37 (fondu → 285,83) → 344,1 | `b_m4_colonne`, `b_m4_resume`, `b_m4_regrouper` ; fin : anchor(344,1) |

Ancres de coupe calées sur la grille 30 i/s (`grille()` de la partie A) : paire autour de 208,3 et de 259,8, puis
`anchor(234.2)` / `anchor(285.37)` sur l'écran prêt.

## Mise en place
- `b_amorce` (**supprimée à la fusion**) : accueil, `recaler(207.93)`, `anchor(207.93)`. Rien d'autre : tout le nécessaire est
  fait PENDANT les passages masqués, dans des scènes gardées à la fusion.
- `b_vers_m3` (208,3, sous la carte) : `page.on('dialog', accept)` (le tableau de bord de A est en édition), question
  enregistrée **« Somme du total par catégorie »** créée par l'API avec le compte neuf (collection personnelle, affichage
  `table`) = requête de la partie A (Orders ⨝ Products, Created At « 3 mois précédents », Somme de Total par
  Products → Category ; id des champs relus par `/api/database/1/metadata`) ; puis sa version modifiée (affichage barres,
  `original_card_id`) ouverte : en-tête **« Démarré depuis Somme du total par catégorie »** comme l'original (« Started from
  Sum of total by categories »). Pastille du filtre masquée (bouton « Masquer les filtres », l'original affiche « Filter 1 »
  sans pastille). `--reset` supprime cette question (créateur metabot…). **Aucun ajout à `preparer_donnees.py`.**
- `b_vers_m4` (259,8, sous la carte) : `/question/notebook#` sur Orders ; clic « Colonne personnalisée » puis Échap →
  étape vide « Colonne personnalisée » (bouton +) ; clic « Résumer » puis Échap → étape « Résumer » vide ; ▶ de l'étape
  Données → « Aperçu » (10 lignes). Même écran que l'original à 285,4. Curseur au repos (830, 755).

## Scènes (t = original)
| Scène | Actions |
|---|---|
| `b_m3_type` | « Visualisation » arrivée 237,6, clic 238,1 → liste des types (238,55) ; curseur immobile sur « Terminé » jusqu'à 243,5 ; tuile « Barres horizontales » 244,2 / 244,45 ; engrenage de la tuile 246,9 / 247,2 → « Options Barres horizontales » (247,55) |
| `b_m3_format` | « … » de la série « Somme de Total » 249,3 / 249,45 → fenêtre Style / Mise en forme ; onglet « Mise en forme » 250,0 ; liste « Style de séparateur » 250,7 / 250,75 ; option « 100 000,00 » 251,7 / 252,0 |
| `b_m3_libelles` | onglet « Affichage » 252,85 (le même clic ferme la fenêtre de mise en forme, comme l'original) ; interrupteur « Afficher les valeurs sur les points de données » 253,6 (« Complet » déjà actif, comme « Full ») ; écart 254,0 ; onglet « Axes » 254,3 ; sélection à la souris de « Products → Category » dans « Libellé » de droite à gauche 255,0 → 255,45 ; frappe « Catégorie » 255,85 → 256,25 ; survol « Afficher les lignes et les graduations » 256,6 ; « Terminé » 257,3 / 257,5 ; curseur vers le bas gauche 259,0 |
| `b_m4_colonne` | molette 294,1 → 294,8 (150 px) ; + de « Colonne personnalisée » 296,0 / 296,9 → éditeur (297,0) ; formule collée 298,2 → 298,4 `[Subtotal] / [Quantity] ` (espace final : voir pièges) ; champ du nom 301,0 / 301,15 ; frappe « Prix unitaire » 301,3 → 301,95 ; « Terminé » 302,4 / 302,55 ; ▶ de l'étape 303,05 / 303,2 (**étape en plus** en 0.65) ; molette 303,5 → 304,0 jusqu'à l'aperçu de l'étape (en-tête à y ≈ 150) ; main sur la colonne « Prix unitaire » 304,6 |
| `b_m4_resume` | molette 306,9 → 307,3 (bas de page) ; « Choisissez une fonction ou une métrique » 308,3 / 308,55 ; « Expression personnalisée » 309,1 / 309,5 ; bouton ƒ « Navigateur de fonctions » 312,1 / 312,25 (infobulle) ; liste parcourue à la molette 313,0 → 314,4 puis remontée 314,8 → 315,8 ; curseur I dans l'éditeur 316,4 ; `Share([Total] > 50)` collé 324,2 → 324,3 ; champ du nom 326,2 / 326,35 ; frappe « Part des commandes > 50 » 326,5 → 327,1 ; « Terminé » 327,8 / 327,95 ; « Visualiser » 329,35 / 329,6 → **76.54%** (330,15) |
| `b_m4_regrouper` | main en bas à gauche 330,9 ; « Résumer » (en-tête) 333,6 / 333,75 → barre latérale « Résumer par / Regrouper par » ; survols User ID 334,4, Tax 335,2 ; molette 335,6 → 336,8 et 337,4 → 338,3 jusqu'à PRODUCT ; « Category » 338,95 / 339,0 → barres ; « Terminé » 340,4 / 340,55 ; la main remonte à travers les barres : Widget 341,0 (infobulle « Part des commandes > 50 81.25% »), Gizmo 341,3 (72.58%), haut de la fenêtre 341,6 ; anchor(344,1) |

## Libellés FR réellement affichés (pour le traducteur)
- En-tête M3 : « Démarré depuis Somme du total par catégorie » ; titre « Somme de Total par Products → Category » ;
  « Sample Database / Orders + Products » ; « Filtre 1 », « Résumer », « Éditeur », « Sauvegarder » ; bas : « Visualisation ».
- Liste des types : Barres, Barres horizontales, Camembert, Courbe, Aire, Combiné, Cascade, Nuage de points, Table,
  Tableau croisé dynamique, « AUTRES GRAPHIQUES » (replié) ; bouton « Terminé ».
- Options : « Options Barres horizontales » ; onglets « Données / Affichage / Axes » ; « Axe Y : Products → Category »,
  « Axe X : Somme de Total » (« … ») ; fenêtre « Style / Mise en forme » : Style « Normal », « Style de séparateur »
  (100,000.00 / 100 000,00 / 100.000,00 / 100000.00 / 100’000.00), « Nombre de décimales », « Multiplier par un nombre »,
  « Ajouter un préfixe » ($), « Ajouter un suffixe » (dollars).
- Affichage : « Empilement » (Ne pas empiler / Empiler / Empiler - 100%), « Ligne d’objectif », « Afficher les valeurs sur les
  points de données », « Mise en forme des libellés de valeur : Compact / Complet ».
- Axes : « Axe Y », « Afficher le libellé », « Libellé », « Afficher les lignes et les graduations : Afficher »,
  « Échelle : Ordinal ». Résultat : axe titré « Catégorie », valeurs « 13 789,79 », « 16 349,64 », « 12 656,37 », « 15 875,67 ».
- Notebook M4 : « Sample Database / Orders », « Données », « Aperçu », « Colonne personnalisée », « Résumer »,
  « Choisissez une fonction ou une métrique » par « Choisissez une colonne pour regrouper par », « Visualiser ».
- Éditeur de colonne : « Saisissez votre expression, appuyez sur '[' pour les colonnes… », « Combiner des colonnes »,
  « Extraire des colonnes », « Donnez un nom à votre colonne… », « Annuler », « Terminé ». Colonne créée : **« Prix unitaire »**.
- Liste des fonctions : « Fonctions de base » (Nombre de lignes, Somme de …, Moyenne de …, …), « Métriques »,
  « Expression personnalisée ». Éditeur : « Expression personnalisée », « Donnez un nom à votre agrégation… » ; bouton ƒ :
  infobulle « Navigateur de fonctions » ; panneau « Rechercher des agrégations… », section « Agrégations » : noms de fonctions
  **en anglais** (Average, Count, CountIf, Distinct, DistinctIf, Max, Min, Share, Sum, SumIf…), descriptions en français.
- Agrégation : **« Part des commandes > 50 »** ; résultat « 76.54% » ; barre latérale « Résumer par », « Regrouper par »,
  « Rechercher… », sections ORDERS / PRODUCT / USER ; titre final « Part des commandes > 50 par Product → Category ».

## Écarts de version (ce que la voix doit dire autrement)
1. **Share([Total] > 50)**, pas 15 (transcription fautive) : 76,54 % sur la base d'exemple 0.65 (vérifié par l'API :
   0,76535 ; par catégorie 71,9 / 79,3 / 72,6 / 81,2 %).
2. Noms traduits : « Item price » → « Prix unitaire » ; « High value orders share » → « Part des commandes > 50 » (choisi
   parce que la couleur des séries dépend du nom : « Part des commandes à forte valeur » donnait des barres violettes, celui-ci
   des barres **vertes** comme l'original). Dans l'original les noms viennent de l'autocomplétion du navigateur ; ici, frappe rapide.
3. Type « Row » → « Barres horizontales » ; la liste 0.65 n'a pas Funnel / Detail / Map visibles (« AUTRES GRAPHIQUES » replié).
   « line chart, pie chart, area » → Courbe, Camembert, Aire existent.
4. Séparateur : l'instance de l'original partait de « 100 000,00 » et passait à « 100000.00 » ; 0.65 part de « 100,000.00 »
   (format anglais) : on choisit **« 100 000,00 »** (format français), même intention (« par exemple le format des nombres »).
5. « gear icon » : engrenage sur la tuile sélectionnée ; « labels » : onglet « Axes », champ « Libellé » → « Catégorie ».
6. Montants M3 plus bas que l'original (≈ 12 600 – 16 300 au lieu de 27 500 – 39 500) : filtre relatif « 3 mois précédents »
   sur des données décalées ; la voix ne cite aucun montant.
7. Aperçu du résultat de la colonne personnalisée : en 0.65 il faut cliquer ▶ de l'étape (clic rapide 303,05-303,2).
8. Dates de l'aperçu au format « février 11, 2028, 9:40 PM » (0.65 FR, données +3 ans) : ne pas les citer.
9. Regroupement : la barre latérale propose « Product → Category » (clé étrangère) : titre « … par Product → Category ».

## État final de l'écran (344,1)
Question non enregistrée « Part des commandes > 50 par Product → Category » (Sample Database / Orders), barres vertes
Doohickey 71,9 %, Gadget 79,3 %, Gizmo 72,6 %, Widget 81,2 % (axe 0-100 %, titre d'axe « Part des commandes > 50 »),
barre latérale fermée, curseur flèche en (900, 100) (haut de la fenêtre, entre le titre et « Filtre »). Notebook : colonne
personnalisée « Prix unitaire », résumé Share([Total] > 50) par Product → Category.

## Positions (px CSS, viewport 1600×827) des éléments agrandis par les zooms de l'original
- 243,6 → 258,0 (×1,58, point fixe original ≈ (53, 241) CSS) : panneau de gauche x 0-400 ; tuiles (68,169) / (156,169) ;
  onglets Données (67,210), Affichage (156,210), Axes (231,210) ; « … » de la série (354,389) ; fenêtre Mise en forme
  x 376-714, y 105-692 ; liste des séparateurs ouverte y ≈ 350-495 ; interrupteur valeurs (360,431) ; Libellé (200,386) ;
  « Terminé » (200,790). Le bas de la fenêtre de mise en forme (y > 650) sort du zoom, comme dans l'original.
- 298,55 → 303,3 (×1,58) : éditeur de colonne x 46-736, y 316-643 (nom (160,620), « Terminé » (680,620)) ; + de l'étape (66,667).
- 304,1 → 306,8 (×1,58, centre original ≈ (1073, 308) CSS) : aperçu de l'étape, en-tête y ≈ 150-168, colonne
  « Prix unitaire » x ≈ 1050-1135 (valeurs 18.82, 36.98, 26.36…), main en ≈ (1102, 358).
- 324,3 → 330,2 (×1,58) : éditeur d'expression de résumé x 46-736, y 248-625 (ƒ (714,317), nom (175,601),
  « Terminé » (680,601)) ; liste des fonctions x 736-1160.
- 338,5 → 342,7 (×1,56, point fixe original ≈ (1066, 557) CSS) : barre latérale x 1246-1600, « Category » (1333,578),
  « Terminé » (1423,790).

## Pièges rencontrés (nouveaux)
- Prise fenêtrée : après un `insertText('[Subtotal] / [Quantity]')`, la liste d'autocomplétion « Quantity » s'ouvre et
  reste jusqu'au clic suivant (invisible en `--debug`). Espace final dans le texte collé + Échap de secours
  (`sansAutocompletion`, Échap ferme la liste sans fermer l'éditeur : testé).
- Bouton « Résumer » de l'en-tête d'une question : nom accessible « sum icon Résumer » (`exact: 'Résumer'` échoue).
- `page.goto` vers la même URL (même hash) ne recharge pas la page ; un `beforeunload` non accepté annule la navigation.
- Couleur d'une série = fonction du nom de l'agrégation : tester quelques noms par l'URL (`aggregation-options`) pour
  retrouver la couleur de l'original.

## Points fragiles
- 0.65 ouvre l'éditeur de colonne au-dessus du + : il dépend du défilement de 150 px (294,1) ; vérifié dans les prises.
- Le défilement de la liste « Regrouper par » est mesuré à chaque essai (Category amenée à y ≈ 560).
- Les infobulles des barres (341,0-341,3) n'apparaissent qu'en prise fenêtrée (vérifié dans raw_b.mkv).
