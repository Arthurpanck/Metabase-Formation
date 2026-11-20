# 040 « From Power BI to Metabase » — partie C (344,1 s → fin 446 s)

Scénario : `scenes_c.js` (Metabase 0.65.6.1, français). Instants = vidéo d'origine. Contrôle final : `--debug` jusqu'à
`TERMINÉ` deux fois de suite (d21 avec `--explore`, d22), compte neuf + `--reset` avant chaque essai, 264 ancres monotones ;
disposition vérifiée dans le scénario (`verifierDisposition` → « disposition conforme » dans le journal). Trois prises de
contrôle `--record` sur un écran privé (:93) + rendu partiel `composer.py` comparé à l'original image par image (planches EN/FR
toutes les 1-2 s de 361 à 427) : tempo et écrans conformes.

## Plage et mise en place
| Segment de l'original | Instants | À filmer |
|---|---|---|
| carte de section « Dashboard » | 344,1 → 348,63 | non (carte FR au montage) |
| Power BI n°5 | 348,63 → 360,57 | non (plan repris de l'original) : `c_accueil` y fait le `goto('/')` **sans tempo** (≈ 5 s réelles, ancres 349,0 / 349,1 / 360,4) |
| **Metabase M5** | 360,57 → 427,67 | oui |
| face cam puis carte de fin | 427,67 → 446 | non ; la prise s'arrête à 429,0 (dernière image : tableau « Analytic Events ») |

- `c_amorce` (SUPPRIMÉE à la fusion) : ouvre une question (état de fin de la partie B), `recaler(344.1)` + `anchor(344.1)`.
- `c_accueil` ne dépend pas de l'état laissé par la partie B (navigation explicite vers l'accueil). Curseur de départ posé à
  l'image (1265, 326) de l'original. L'accueil montre ce que le compte a visité (parties A/B) : « Reprenez… » / tables populaires.
- Données : `preparer_donnees.py` inchangé. Le tableau de bord est créé **dans la prise** (UI) ; `--reset` le supprime
  (avec son comportement au clic et son filtre).

## Scènes (t = original ; arrivée / clic)
| Scène | Action | t |
|---|---|---|
| c_nouveau | « Nouveau » (arrivée / clic) | 361,2 / 361,3 |
| | « Tableau de bord » (4ᵉ entrée en 0.65) | 362,1 / 362,55 |
| | nom « Exemple de tableau de bord » tapé (l'original prend une suggestion du navigateur à 363,8) | 363,3 → 364,1 |
| | champ collection / « Collection de l'entreprise » / « Sélectionner » | 364,85 / 366,3 / 367,4 |
| | « Créer » → édition vide | 368,4 → 368,95 |
| c_cartes | « Ajouter un graphique » | 369,7 |
| | 7 questions (ordre de l'original) : Sièges actifs 370,85 · Abonnements actifs 371,57 · Sièges inactifs 371,9 · Abonnements inactifs 372,25 · Nombre d'événements 372,6 · Abonnements actifs par mois 372,95 · Somme des paiements par pays 373,6 | |
| | molette vers le haut | 374,25 → 374,5 |
| c_disposition | carte du monde → en haut à droite (appui, arrivée, relâché) | 375,0 / 375,75 / 376,4 |
| | « Sièges inactifs » → sous « Sièges actifs » | 377,0 / 377,5 / 377,85 |
| | « Abonnements inactifs » → à côté | 379,0 / 379,6 / 380,5 |
| c_titre | « Fermer la barre latérale » (étape 0.65, faite vite ; l'original la ferme à 381,2) | 381,1 |
| | « T » (infobulle) / « Titre » | 381,7 → 382,35 / 382,65 |
| | curseur sur la carte titre, frappe « Vue d'ensemble » | 383,1 ; 383,15 → 383,7 |
| | glisser du titre vers la rangée 0 | 384,8 → 385,5, relâché 385,75 |
| c_filtre | entonnoir (infobulle) / « Emplacement » | 388,45 → 388,6 / 390,3 |
| | « Sélectionner… » de « Sièges actifs » / « Country » | 392,15 / 393,15 |
| | « Connexion automatique » | 394,0 |
| | « Terminé » / « Sauvegarder » | 395,05 / 397,0 |
| c_comportement | crayon « Modifier le tableau de bord » | 399,5 → 399,85 |
| | icônes de la carte du monde survolées : options de visualisation 401,2 · Visualiser autrement 401,95 · Comportement au clic 402,6, clic 402,8 | |
| | « Mettre à jour un filtre de tableau de bord » | 404,3 / 404,85 (panneau 405,0) |
| | « Emplacement » (main immobile 405,6 → 407,9) | clic 407,95 |
| | « Account → Country » | 409,2 / 410,0 |
| | « Terminé » / « Sauvegarder » | 411,0 / 411,2 · 412,6 / 412,8 |
| c_pays | Russie (infobulle 414,7) → RU : 1,638 / 14 / 312 / 65 | clic 415,0 |
| | Canada → CA | 416,5 / 416,8 |
| | États-Unis → US : 2,266 / 54 / 2,533 / 258 | 418,1 / 418,35 |
| c_forage | barre « mai 2022 » de « Nombre d'événements » (infobulle 1,877) | 422,2 / 422,8 |
| | « Voir ces enregistrements » → « Analytic Events » | 423,7 / 424,8 → 425,2 |
| | repos sur une ligne (colonne Timestamp) jusqu'à la coupe | 425,6 → 427,67 |

### Relevés propres (4-10 i/s) qui corrigent `storyboard.actions`
- Pays cliqués : **RU (415,0), CA (416,8), US (418,35)** (filtre affiché « Location RU / CA / US » dans l'original ; chiffres
  identiques dans la base d'exemple 0.65 : RU 1 638 / 14 / 312 / 65, CA vide / vide / 129 / 24, US 2 266 / 54 / 2 533 / 258).
- « Update a dashboard filter » : arrivée 404,3, clic **404,85** (panneau « Pick one or more filters… » à 405,0), pas 404,15.
- « Location » (comportement au clic) : clic **407,95** (liste visible 408,1), pas 408,6. « Accounts → Country » : arrivée 409,2,
  clic **410,0**. « Done » : 411,0 / **411,2**. « Save » : 412,6 / **412,8** (« Saving… » 413,0).
- Carte du monde : saisie 375,0, en place 375,75, relâchée ≈ 376,4 (pas 377,0). Titre : en haut dès 385,75 ; de 385,75 à 388,0
  le curseur (flèche « déplacer ») longe le titre vers l'entonnoir.
- 395-397 : curseur invisible dans l'original (sous la bulle face cam, coupe probable : à 397,0 il est déjà vers (653, 387)).

## Libellés FR réellement affichés (pour le traducteur)
- Menu « Nouveau » : Exploration IA, Question, Requête SQL, **Tableau de bord**, Document.
- Fenêtre « **Nouveau tableau de bord** » : Nom, Description, « Dans quelle collection cela doit-il aller ? », Annuler / **Créer**.
- « **Sélectionner une collection** » : Éléments récents, Nos analyses, … ; « **Collection de l'entreprise** » ; **Sélectionner**.
- Édition : « Vous êtes en train d'éditer ce tableau de bord. » Annuler / **Sauvegarder** ; onglet « Onglet 1 » ; état vide
  « Créez une nouvelle question ou parcourez vos collections pour en trouver une existante. » + **Ajouter un graphique**.
- Barre latérale : Rechercher…, Nouvelle Question, Nouvelle requête SQL, « NOS ANALYSES › COLLECTION DE L'ENTREPRISE ».
- Barre d'outils : infobulles « Fermer la barre latérale », « **Ajouter un titre ou du texte** » (menu **Titre** / Texte),
  « **Ajouter un filtre ou un paramètre** ». Titre saisi : « **Vue d'ensemble** ».
- Types de filtre : Sélecteur de date, Regroupement temporel, **Emplacement** (Pays, État, code postal…), Texte ou catégorie,
  Nombre, Booléen, ID.
- Mode filtre : « **Colonne à filtrer** », « Sélectionner… », colonne « **Country** », pastilles « Accounts.Country » /
  « Account.Country » + « Connecté automatiquement » ; panneau « Paramètres du filtre » (Libellé « Emplacement », Opérateur
  « Est »), **Terminé**. Notification : « Connecter automatiquement ce filtre à toutes les questions contenant
  « Accounts.Country » ? » [**Connexion automatique**] puis « Le filtre a été connecté automatiquement à toutes les questions
  contenant « Accounts.Country ». » [Annuler].
- Lecture : filtre « **Emplacement** » ; crayon « **Modifier le tableau de bord** ».
- Icônes d'une carte (édition) : Ajouter un filtre, « Options de visualisation », « Visualiser autrement », « **Comportement au
  clic** », Remplacer, Dupliquer, Supprimer.
- Panneau : « **Comportement au clic pour** Somme des paiements par pays » ; « Ouvrir le menu d'exploration détaillée
  Metabase », « Aller vers une destination personnalisée », « **Mettre à jour un filtre de tableau de bord** » ;
  « Choisissez un ou plusieurs filtres à mettre à jour », « Filtres disponibles », **Emplacement**, COLONNES
  « **Account → Country** », « Somme de Payment » ; Annuler / **Terminé**. Carte titre : « Carte d'en-tête » ; carte du monde :
  « Au clic · Filtrer ce tableau de bord ».
- Carte : infobulle « Account → Country: Russia · Somme de Payment: 240,860.6 » ; filtre « Emplacement: RU » (puis CA, US).
- Forage : infobulle « mai 2022 · Nombre 1,877 +78.08% » ; menu « **Voir ces enregistrements** », « Voir ce mois par semaine »,
  « Ventiler par… », « Insights automatiques… », « Copier la valeur », « Filtrer par cette valeur » ; résultat « Sample Database /
  **Analytic Events** », pastilles « Timestamp: Mois est mai 1–31, 2022 », « Account → Country is US », « Affichage de 1,877 lignes ».

## Écarts de version (ce que la voix doit dire autrement)
- Nom tapé au lieu d'une suggestion d'autocomplétion ; nom traduit « Exemple de tableau de bord ».
- Type de filtre « **Emplacement** » (l'original : « Location » ; la voix dit « a region filter ») : dire « un filtre Emplacement ».
- « Select a click behavior » n'existe pas : l'icône s'appelle « **Comportement au clic** » ; l'action « **Mettre à jour un filtre de
  tableau de bord** » ; la colonne « **Account → Country** ».
- Barre latérale fermée par son bouton (l'original la ferme sans geste visible) ; menu Nouveau à 5 entrées.
- Pas de « zoom » au forage : le menu propose « Voir ces enregistrements » (cliqué, comme l'original) et « Voir ce mois par
  semaine » ; la voix peut dire « voir les données derrière » sans parler de zoom.
- Filtre CA : « **null** » (Sièges actifs) et « **0** » (Abonnements actifs) au lieu du bateau « aucun résultat » de l'original.
  Correctif testé (non appliqué, voir ci-dessous).
- Pastille du forage « Account → Country **is** US » : mot anglais dans la traduction 0.65.6.1 (ne pas citer).
- Séparateurs de milliers « 25,745 » (réglage de l'instance, comme les autres parties).

### Correctif proposé (CA vide comme l'original) — à décider par le principal
Questions « Sièges actifs » et « Abonnements actifs » avec un regroupement sur ACTIVE (une seule ligne, chiffre inchangé ;
aucune ligne pour CA → état vide « bateau ») : testé sur mb3 (25,745 / 464 inchangés, CA = deux bateaux), puis remis à l'état
d'origine. Dans `preparer_donnees.py` : ajouter `"breakout": [F(ACTIVE)]` aux deux requêtes et `{"scalar.field": "sum"}` /
`{"scalar.field": "count"}` en réglages, et pour les instances déjà créées un `PUT /api/card/<id>` idempotent de ces deux
définitions (par exemple dans `--reset`).

## État final de l'écran (429,0)
Page de question ad hoc « Sample Database / Analytic Events » (tableau, filtres Timestamp = mai 2022 et Account → Country = US,
1 877 lignes), curseur au repos sur la colonne Timestamp (≈ 565, 309 px CSS). Le tableau de bord « Exemple de tableau de bord »
(Collection de l'entreprise) est enregistré avec : titre « Vue d'ensemble » 24×1, 4 indicateurs 6×3 en 2×2, carte 12×6 à droite,
histogramme et courbe 12×6 dessous, filtre « Emplacement » relié aux 7 cartes, comportement au clic sur la carte du monde.

## Zooms
Aucun zoom dans M5 (storyboard). Positions utiles (px CSS, viewport 1600×827, barre latérale fermée) : grille 276-1324 ;
« Sauvegarder » ≈ (1515, 24) ; panneau latéral (filtre, comportement) x 1217-1600 ; « Terminé » ≈ (1529, 799).

## Points fragiles
- **Glisser du titre** : en 0.65 un glisser progressif à travers « Sièges inactifs » puis « Sièges actifs » (cartes déplacées à la
  main juste avant) les intervertit, quelle que soit la vitesse ; un tableau de bord identique créé par API ne le fait pas.
  Solution : trajet régulier jusqu'à la rangée 7, puis saut rapide (2 événements) à la rangée 0 à 385,25 ; le champ du titre
  perd le focus juste avant l'appui (sinon le glisser ne part pas).
- Glissers des cartes (arcs du moteur) : conformes en `--debug` et en prise ; `verifierDisposition` l'écrit dans le journal.
- Bulle d'URL de Chrome : `href` retirés des titres de cartes et des cellules du tableau (`sansBulleUrl`) ; ligne « Modifié il y
  a… » masquée (`masquerRevision`).
- Après « Connexion automatique », le bouton « Annuler » de la notification apparaît sous le curseur : le curseur s'écarte à 394,3.
- Retard de prise (4 à 11 s sous charge, surtout après les 7 ajouts et autour des sauvegardes) : `resync(t)` recale l'horloge du
  tempo (si `at(t)` ne fait pas attendre) avant chaque geste dont la durée réelle compte (frappes, glissers, survols tenus) ;
  journal « recalé à … ». Le montage reste juste (les ancres gardent leur référence).
- « Sauvegarder » recharge le tableau de bord (page vide quelques centaines de ms en prise) : curseur écarté en 0,08 s, ancres
  serrées autour du rechargement (397,1 / 397,134 ; 413,0 / 413,034), puis repos de l'original.
- La carte du monde se redessine après chaque filtre : `pays()` réessaie jusqu'à 15 s (en prise, échec sans cela à la 1ʳᵉ prise
  de contrôle) ; pays repérés par `geoJson.features[i].properties.ISO_A2` (composant React parent des chemins
  `choropleth-feature`, même ordre).
- Colonne du comportement au clic visée par `getByRole('option', { name: 'Account → Country' })` (le même texte reste affiché
  après le choix : une attente « disparu » sur le texte coûtait 10 s).
