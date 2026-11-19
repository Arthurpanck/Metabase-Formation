# Partie A — 0 → 105,0 s (« How to create a dashboard », Metabase 0.65.6.1 FR)

Scénario : `scenes_a.js` (via `travail/how-to-create-a-dashboard/scen_a/scenes.js`). Instance : http://localhost:3001, écran :101.
Contrôle : après `--reset` + compte neuf, TERMINÉ en `--debug --explore` deux fois de suite avec le code final (d4, d5), puis prise
réelle chronométrée (`essai.mkv`, TERMINÉ, RETARD max 2,40 s rattrapé). Captures vérifiées à l'œil : d1-d5/, `essai_img/` (38 images
de `essai.mkv` aux instants clés, extraites par interpolation des anchors comme `composer.py`).

## Scènes et instants (original relevé à 4 i/s, ±0,25 s ; t = arrivée du curseur)
| Scène | Plage | Gestes |
|---|---|---|
| `a_debut` | sans tempo (**CONSERVÉE** à la fusion) | `visiterRecents(M)` (9 questions ouvertes dans le navigateur, attente de `/api/activity/recents?context=views`) ; `/dashboard/1` onglet « Vue d'ensemble », attente des 7 cartes rendues + 2,5 s ; souris au bord droit (1436, 380), curseur factice caché (`__fcSet(-100,-100)`) ; **`anchor(0)` puis `M.recaler(0)`**, `at(5.8)` + `anchor(5.8)` : la vidéo 0 → 5,8 s montre le tableau de bord immobile (sous la carte titre jusqu'à 5,4 et pendant le fondu 5,5-6,2). |
| `a_onglets_filtre` | 5,8 → 31,6 | rien jusqu'à 25,7 (anchor 24,0) ; **26,0 le curseur apparaît** à droite (1207, 235) ; 26,75 sous les onglets ; **clic 27,25 onglet « Données démographiques »** ; anchor(27,9) cartes rendues ; 28,25 vers la gauche ; 29,0 survol « Lieu » ; **clic 29,2** (liste, anchor 29,4) ; 29,75 survol « AK » ; **clic 29,9** ; 30,5 dans la liste ; 30,75 survol « Ajouter un filtre » ; **clic 31,25** ; anchor(31,6) quand la carte des États montre « $36.2k + » et que les cartes sont rechargées. |
| `a_lien_collection` | 31,6 → 47,3 | 31,75 → 32,75 le curseur part à droite, hors des cartes (1283, 510) ; **défilement 32,8 → 33,3** (6 × 40 px, jusqu'en bas) ; 34,3 descend par la marge droite (1290, 826) ; **35,0 sur le texte de la carte lien « Collection de tableaux de bord »** (passe en bleu, bulle d'URL `localhost:300N/collection/5-collection-de-tableaux-de-bord`) — trajet le long de la carte lien : aucun graphique survolé (infobulles ECharts) ; micro-déplacements 41,0 / 45,0 sur le lien ; **clic 47,1** ; barre de navigation fermée par `[` si elle s'ouvre (jamais vu) ; anchor(47,3). |
| `a_nouveau_tdb` | 47,3 → 68,0 | le curseur erre sur le bas de la liste (47,75 / 48,0 / 48,25, lignes surlignées + bulles d'URL comme l'original) puis 48,75 à droite (1161, 300) ; **défilement aller-retour** 49,1 → 49,5 (4 × 25 px vers le bas, le curseur se retrouve sur l'en-tête « Dernière modification le ») et 49,9 → 50,25 (retour) ; 52,0 (1179, 316) ; 53,25 (1300, 252) ; 54,25 survol « Nouveau » ; **clic 54,75** (menu, anchor 55,0) ; 55,75 survol « Tableau de bord » ; **clic 56,1** (fenêtre, anchor 56,5) ; 57,0 à 28 px à gauche du « × » ; **frappe 57,7 → 60,75** de « Tableau de bord d'exemple » (25 caractères, une lettre tous les 127 ms, `keyboard.type` lettre à lettre, sans clic : le champ Nom a le focus) ; 61,0 survol du champ collection ; **clic 61,5** (« Sélectionner une collection », anchor 61,75) ; 62,4 sous la liste ; 62,75 survol « Collection de tableaux de bord » ; **clic 63,5** (déjà sélectionnée, comme l'original) ; 64,0 survol « Sélectionner » ; **clic 64,3** (anchor 64,5) ; 65,25 sous la fenêtre ; 66,0 sur « Créer » (attend 1,5 s comme l'original) ; **clic 67,5** ; anchor(68,0) en mode édition. |
| `a_ajout_questions` | 68,0 → 92,25 | curseur immobile là où était « Créer » ; **caché de 70,75 à 78,75** (l'original masque le curseur immobile) ; il réapparaît et glisse vers « Ajouter un graphique » (arrivée 79,75) ; **clic 80,2** → barre latérale des questions (anchor 80,75) ; 81,6 / 82,8 vers la barre ; 83,25 survol « Nombre de comptes », **clic 83,85** (anchor 84,05) ; 84,2 ; 84,5 survol « Chiffre d'affaires et commandes dans le temps » (1re ligne ; infobulle du nom complet), **clic 85,6** (anchor 85,8) ; 86,4 ; 86,9 survol « Somme du total par catégorie », **clic 87,15** (anchor 87,75) ; 88,3 / 91,2 sur la grille vide à gauche de la barre ; 91,5 survol « Nombre cumulé de comptes », **clic 91,65** ; anchor(92,25). Disposition alors : Nombre de comptes 6×3 (0,0), Chiffre d'affaires 12×6 (col 6, row 0), Somme 12×6 (0, 6), Nombre cumulé 12×6 (12, 6) — identique à l'original. |
| `a_disposition` | 92,25 → 105,0 | 92,9 → 96,0 le curseur attend à droite de « Chiffre d'affaires… » (grille vide) ; 98,5 sur le titre de la carte ; **glisser 98,6 → 99,5** de 6 colonnes à droite (`mouse.down`, `moveTo` 0,7 s, `up`) → col 12, « Somme… » remonte en row 3 ; 100,0 sur la poignée bas-droite de « Nombre de comptes » ; **redimensionnement 100,2 → 102,9** (deux `moveTo`, 1,1 + 1,3 s) 6×3 → 12×6, « Somme… » repoussée en row 6 ; 103,25 / 103,5 sur l'en-tête de « Nombre cumulé… » (au-dessus du graphique, à gauche de la barre d'icônes : ni infobulle ECharts ni infobulle d'icône) ; **appui court 104,0 → 104,5** (down, 4 px, up : la carte se soulève/grise 0,5 s comme l'original, aucun déplacement) ; 104,75 bas de la carte ; 105,0 repos sous la carte ; anchor(105,0). |

## visiterRecents(M, ids?, { timeout })
Exportée : `const { visiterRecents, ORDRE_RECENTS } = require('./scenes_a.js');` puis `await visiterRecents(M)` dans une amorce
(sans tempo, avec le compte de la prise : `M.page`). Ouvre `/question/<id>` pour chaque id (attente de
`query-visualization-root` puis de la fin des indicateurs de chargement, + 0,6 s), puis interroge
`/api/activity/recents?context=views` toutes les 2 s (≤ 90 s, en pratique quelques secondes) jusqu'à ce que tous les ids y soient ;
journalise la liste obtenue et la renvoie (ids des cartes, plus récente d'abord). Ordre de visite par défaut (`ORDRE_RECENTS`, de la
plus ancienne à la plus récente) : 41 Comptes actifs et inactifs, 12 Chiffre d'affaires et commandes dans le temps (E-commerce),
21 Produits les plus vendus (E-commerce), 45 Commandes par mois, 47 Offre, 44 Nombre de comptes, 48 Chiffre d'affaires et commandes
dans le temps (Collection de tableaux de bord), 49 Somme du total par catégorie, 42 Nombre cumulé de comptes.
Résultat mesuré à chaque essai : `[42,49,48,44,47,45,21,12,41]` = **Nombre cumulé de comptes, Somme du total par catégorie, Chiffre
d'affaires et commandes dans le temps, Nombre de comptes, Offre, Commandes par mois, Produits les plus vendus, Chiffre d'affaires et
commandes dans le temps (E-commerce), Comptes actifs et inactifs** — exactement l'ordre des « Recents » de l'original à 177,25 s.
(L'ajout des 4 cartes par la barre latérale pendant la partie A suit le même ordre ; je n'ai pas vérifié si la 0.65 l'enregistre
comme « sélection » : à contrôler par la partie B dans sa fenêtre de choix.) La fenêtre « Sélectionner une collection » de la partie A
s'ouvre quand même sur « Nos analyses » (aucune collection visitée).

## ÉTAT EXACT DE FIN à 105,0 s (amorce de la partie B)
- URL : `http://localhost:300N/dashboard/<id>-tableau-de-bord-dexemple` (id nouveau à chaque prise : le retrouver par `M.page.url()`
  ou par l'API, nom « Tableau de bord d'exemple », collection 5). Le tableau de bord existe en base (créé à 67,5) **sans aucune carte
  enregistrée** (`dashcards: []`, `tabs: []`, `width: "fixed"`, pas de description) : les 4 cartes sont des modifications NON
  enregistrées du mode édition.
- **Mode édition** : bandeau bleu « Vous êtes en train d'éditer ce tableau de bord. » + « Annuler » / « Sauvegarder ». Titre
  « Tableau de bord d'exemple » en haut à gauche (33, 94) (décalé à gauche par la barre latérale), barre d'outils « + » (bleu, actif),
  « T ⌄ », lien ⌄, section, filtre, « … » ; un seul onglet « **Onglet 1** » (avec chevron) + « + » (Créer un nouvel onglet).
- **Barre latérale d'ajout de questions OUVERTE** (`data-testid="add-card-sidebar"`, x 1057 → 1440) : champ « Rechercher… » vide,
  boutons « Nouvelle Question » / « Nouvelle requête SQL », fil « NOS ANALY… > COLLECTION DE TABLEAUX DE … », 9 questions
  (ordre alphabétique). Le bouton « + » de la barre d'outils s'appelle alors « Fermer la barre latérale ».
- Grille (24 colonnes de 41,5 px, rangées de 46 px, x 32 → 1024, y 201 →) — mesurée à l'écran (d1-d5 et essai) :
  | Carte | col | row | taille | boîte écran (px CSS) |
  |---|---|---|---|---|
  | Nombre de comptes (2,495) | 0 | 0 | 12 × 6 | 32-525 × 201-471 |
  | Chiffre d'affaires et commandes dans le temps | 12 | 0 | 12 × 6 | 531-1024 × 201-471 |
  | Somme du total par catégorie | 0 | 6 | 12 × 6 | 32-525 × 477-747 |
  | Nombre cumulé de comptes | 12 | 6 | 12 × 6 | 531-1024 × 477-747 |
  Équivalent API pour une amorce : `PUT /api/dashboard/:id` avec `dashcards` `[{card_id:44,row:0,col:0,size_x:12,size_y:6},
  {card_id:48,row:0,col:12,size_x:12,size_y:6},{card_id:49,row:6,col:0,size_x:12,size_y:6},{card_id:42,row:6,col:12,size_x:12,size_y:6}]`
  (ids temporaires négatifs), puis crayon « Modifier le tableau de bord » et « + » « Ajouter des questions » pour rouvrir la barre.
- Pas de titre, pas de texte, pas de filtre ; page non défilée ; aucune carte survolée (pas de barre d'icônes visible), aucune
  infobulle, aucun menu ouvert.
- **Curseur au repos en (763, 762) px CSS** (flèche), juste sous la carte « Nombre cumulé de comptes », sur la grille vide
  (original : (728, 690) dans la fenêtre 1380 × 854, même place relative). Partie B : 106,5 survol de l'icône « T ».

## LIBELLÉS FR EXACTS vus à l'écran (pour le traducteur)
- Tableau de bord d'exemple : fil « E-commerce », titre « **Analyses e-commerce** », icônes (aria) « Modifier le tableau de bord »,
  « Part » (sic, = partager), « Abonnements », « Favori », « Plus d'infos », « Déplacer, mettre à la corbeille, et plus… » ;
  onglets « **Vue d'ensemble** », « **Performance du portefeuille** », « **Données démographiques** ». Onglet 1 : filtres
  « Fournisseur », « Période », « Catégorie » ; titre « Santé globale de l'activité » ; texte « Les KPI de l'activité *sont solides* :
  le chiffre d'affaires progresse chaque mois, au rythme du nombre de commandes » ; cartes « Chiffre d'affaires par trimestre »
  (67,863, Q4 2026), « Objectif de chiffre d'affaires du trimestre » (Objectif 250,000), « Total des commandes ce trime… » (1,166),
  « Chiffre d'affaires et commandes dans le temps » (légende Chiffre d'affaires / Commandes, Q2 2025 → Q4 2026)…
- Onglet 3 : un seul filtre « **Lieu** » ; titre « Qui sont nos clients, et où sont-ils ? » ; cartes « Chiffre d'affaires par État »,
  « Acheteurs par tranche d'âge » ; titre « Analyses par âge » ; « Chiffre d'affaires par tranche d'âge », « Chiffre d'affaires par
  âge » ; **carte lien « Collection de tableaux de bord »** (icône dossier, texte bleu au survol).
- Liste du filtre (dialog « Lieu ») : champ « Recherche dans la liste », « Tout sélectionner », AK, AL, AR, AZ, CA, CO, CT… ;
  bouton « **Ajouter un filtre** » (grisé tant que rien n'est coché). Après : pastille « **Lieu: AK** » (sic, sans espace) avec ×,
  la carte ne colore que l'Alaska, légende « $36.2k + ».
- Page de la collection : titre « **Collection de tableaux de bord** », carte épinglée « Vue d'ensemble de l'entreprise / Un tableau
  de bord », champ « Rechercher par nom ou éditeur... », bouton « Filtre », colonnes « Type », « Nom », « Dernière modification par »,
  « Dernière modification le » ; lignes (ordre alphabétique) : Chiffre d'affaires et commandes dans le temps, Clients, Commandes,
  Commandes par mois, Comptes actifs et inactifs, Exemple de tableau de bord, Nombre cumulé de comptes, Nombre de comptes, Offre,
  Somme du total par catégorie, un nouvel exemple, Vue d'ensemble de l'entreprise (ⓘ) ; « Metabot Demo », « novembre 19, 2026 ».
- Bouton « **Nouveau** » → menu : « Exploration IA », « Question », « Requête SQL », « **Tableau de bord** », « Document »
  (plus de « Collection » ni de « Modèle » dans ce menu en 0.65).
- Fenêtre « **Nouveau tableau de bord** » : « Nom » (placeholder « Quel est le nom de votre tableau de bord ? »), « Description »
  (« C'est optionnel mais tellement utile »), « **Dans quelle collection cela doit-il aller ?** » = « Collection de tableaux de bord »
  (avec « … ») ; boutons « Annuler », « **Créer** » (grisé tant que le nom est vide).
- Fenêtre « **Sélectionner une collection** » : champ « Rechercher… », colonne gauche « Éléments récents », « Nos analyses »
  (ouverte), « Collection personnelle de Alex Y. », « Toutes les collections personnelles » ; colonne du milieu « Collection de
  tableaux de bord » (surlignée en bleu), « E-commerce › » ; boutons « Nouvelle collection », « Annuler », « **Sélectionner** ».
- Mode édition : « **Vous êtes en train d'éditer ce tableau de bord.** », « Annuler », « **Sauvegarder** » ; sous le titre
  « Modifié il y a quelques secondes par vous » (au début) ; infobulles (aria) des icônes : « Ajouter des questions »,
  « Ajouter un titre ou une zone de texte », « Ajouter un lien ou une iframe », « Ajouter une section », « Ajouter un filtre ou un
  paramètre », « Basculer la largeur » ; onglet « Onglet 1 », « Créer un nouvel onglet ». État vide : « **Créez une nouvelle
  question ou parcourez vos collections pour en trouver une existante.** » / « Ajoutez des cartes de lien ou de texte. Vous pouvez
  organiser les cartes manuellement, ou commencer avec des mises en page par défaut en ajoutant [icône] une section. » / bouton
  « **Ajouter un graphique** ».
- Barre latérale : « Rechercher… », « Nouvelle Question », « Nouvelle requête SQL », « NOS ANALY… › COLLECTION DE TABLEAUX DE … » ;
  questions « Chiffre d'affaires et commandes dans le t… » (infobulle du nom complet au survol), « Clients », « Commandes »,
  « Commandes par mois », « Comptes actifs et inactifs », « Nombre cumulé de comptes », « Nombre de comptes », « Offre », « Somme du
  total par catégorie » ; au survol d'une ligne, bouton icône « Visualiser autrement » (non utilisé).
- Cartes posées : « 2,495 / Nombre de comptes » ; « Chiffre d'affaires et commandes dans le temps » (légende « Somme de Total »,
  « Somme de Quantity », axes « Chiffre d'affaires » des deux côtés, X « Date des commandes », « janvier 2026 », « juillet 2026 ») ;
  « Somme du total par catégorie » (Y « Somme de Total », X « Product → Category », Doohickey ≈ 300 000, Gadget ≈ 410 000,
  Gizmo ≈ 385 000, Widget ≈ 425 000) ; « Nombre cumulé de comptes » (Y « Nombre cumulé », X « Created At: Trimestre »,
  Q1 2022 → Q1 2030, jusqu'à 2 500).

## Écarts avec l'original (0.65.6.1, édition gratuite, données)
- Onglet 3 : un seul filtre « Lieu », à gauche (original : 4e filtre après Vendor / Date Range / Category) ; la liste s'ouvre sous lui.
  Valeurs AK différentes (« Acheteurs par tranche d'âge » 0-8 au lieu de 0-12) ; légende « $36.2k + » identique.
- Menu « Nouveau » : « Exploration IA » et « Document » en plus, « Collection »/« Modèle » absents ; le curseur ne fait que traverser
  les premières entrées.
- Sélecteur de collection en colonnes (« Nos analyses » ouverte, « Collection de tableaux de bord » déjà surlignée) au lieu de
  l'onglet « Recents » de l'original ; même geste (clic sur la ligne déjà sélectionnée puis « Sélectionner »).
- État vide du mode édition : bouton « Ajouter un graphique » (même effet : ouvre la barre latérale) au lieu du lien « Add a saved
  question » ; le texte n'est plus « This dashboard is looking empty ». La phrase 16 (« …you can add questions or you can ask a
  new one ») colle à « Créez une nouvelle question ou parcourez vos collections… ».
- Barre latérale : ordre alphabétique français, « Chiffre d'affaires… » en 1re ligne (8e dans l'original) : le trajet du curseur
  change, les instants non. Bouton « Visualiser autrement » visible sur la ligne survolée (nouveauté 0.65, non utilisée).
- Le curseur reste dessiné entre 68 et 70,75 puis est caché jusqu'à 78,75 (l'original le masque de 71 à ~78,7) ; il réapparaît à
  sa place et rejoint le bouton (l'original part de (1193, 746) px vidéo, ici de l'ancien emplacement de « Créer »).
- Données : dates décalées (+2 à +5 ans selon les questions : « janvier 2026 », « Q1 2030 ») ; la voix ne cite aucune valeur.
- Imparfait : l'image 47,2 montre la page de collection pendant 0,1 s avec seulement son en-tête (chargement, aussi dans
  l'original 47,25) ; l'image 27,6 montre les squelettes de chargement de l'onglet 3 (≈ 0,3 s, l'original montre des roues).

## Résultats des contrôles
| Essai | Résultat |
|---|---|
| x1-x7 (`--debug --explore`) | exploration : onglets, filtre Lieu, carte lien, menu Nouveau, fenêtre, sélecteur de collection, mode édition, barre latérale, placement des 4 cartes |
| d1 | TERMINÉ (89 s) ; défaut vu : curseur au milieu de la carte lien (élément pleine largeur) → visée du texte (Range) |
| d2 | TERMINÉ ; défaut vu : infobulle ECharts sur « Chiffre d'affaires par tranche d'âge » pendant la descente vers le lien → trajet par la marge droite ; survols de « Nombre cumulé » remontés au-dessus du graphique |
| d3 | TERMINÉ (79 s) |
| essai0.mkv (`--record`, :101) | TERMINÉ ; images vérifiées ; défaut : après le défilement 49,1 le curseur tombait sur le champ de recherche (bord bleu) → 48,75 abaissé |
| **d4, d5** (code final) | **TERMINÉ ×2** (85,5 s et 74,2 s) ; durées de scène : a_debut 23-34 s (visites + récents), a_onglets_filtre 9 s, a_lien_collection 3 s, a_nouveau_tdb 13 s, a_ajout_questions 12 s, a_disposition 5 s (aucune attente de 15-20 s) ; disposition finale identique |
| **essai.mkv** (`--record`, :101, code final, 3 prises en parallèle sur la machine) | **TERMINÉ** (145,7 s, 162 anchors) ; RETARD max **2,40 s** de 31,5 à 34,35 (rechargement des cartes après « Ajouter un filtre », ≈ 2,4 s ; compressé par anchor(31,6) et rattrapé pendant l'attente sur le lien, 0,84 s à 47,4), 0,5 s vers 62, 0,4-0,7 s de 84 à 87,6 (rendu des cartes ajoutées), 0,6 s après le glisser/redimensionnement, **0,47 s à 105,0** ; disposition finale identique ; 38 images vérifiées (`essai_img/`). |
