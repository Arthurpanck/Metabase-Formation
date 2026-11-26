# Lot 12 : rapport

61 images, détail ligne par ligne dans `lot12.jsonl`, scripts dans `scripts/lot12/`.

| statut | nombre |
|---|---|
| remplacee | 40 |
| sans_texte | 9 |
| schema | 9 |
| gif | 2 |
| tiers | 1 (e-mail dans un client de messagerie) |

Le contenu créé est rangé dans la collection « Guides Learn (lot 12) » (id 5). Ce qui devait apparaître dans « Nos analyses » (tableau de bord, carte LTV) et les extraits SQL ont été archivés après la capture.

## Leçons
1. **La Sample Database est en SQLite sur ces instances, pas en H2** : il n'y a ni `DATE_TRUNC`, ni `FORMATDATETIME`, ni `CONCAT`. On utilise `date(x, 'start of month')`, `date(x, 'weekday 1', '-7 days')`, `strftime`, `||`. `sin()`, `pi()` et les fonctions de fenêtre (`AVG() OVER (ROWS 9 PRECEDING)`) fonctionnent. Pour montrer le SQL de la page (avec DATE_TRUNC), on exécute d'abord l'équivalent SQLite, puis on remplace le texte de l'éditeur (`.cm-content`, Ctrl+A, `keyboard.insertText`) sans relancer.
2. **Données synthétiques avec dates** : écrire une question SQL avec `WITH RECURSIVE` (la colonne Date sort en `type/Text`), puis une question MBQL sur `source-table: 'card__ID'` avec `['field','Date',{'base-type':'type/Date','temporal-unit':'week'}]`. Le regroupement temporel et les libellés « Date: Semaine » / « Somme de … » marchent. `aggregation-options` `{name, 'display-name'}` sert à nommer une série ou un axe.
3. **Question non enregistrée** `/question#base64` : ajouter `displayIsLocked: true`, sinon Metabase change le type d'affichage. Avec deux regroupements, il faut `'table.pivot': false` pour garder une table à plat. Le croisé dynamique se règle avec `'pivot_table.column_split': {rows:['CATEGORY'], columns:['CREATED_AT'], values:['count']}` (noms des colonnes de `/api/dataset`).
4. **Sélecteurs v65** : `getByTestId('viz-settings-button')` ouvre les réglages (onglets `getByRole('tab', {name:'Affichage'})`), `viz-type-button` ouvre le sélecteur de graphiques, `getByLabel('Afficher le SQL')` dans l'éditeur ouvre le panneau « SQL pour cette question », `getByLabel('reference icon')` / `getByLabel('snippet icon')` ouvrent les barres latérales de l'éditeur SQL. Barres latérales : `sidebar-left` (400 px) et `visualization-root`. Si un bandeau « Cette question est écrite en SQL » est présent, la hauteur de capture vaut `v.y + v.height - sb.y`.
5. **Extraits SQL** : cliquer sur le nom d'un extrait l'**insère** dans la requête. Pour le déplier, il faut survoler la ligne puis cliquer sur l'icône `chevrondown icon` de la même ligne. Un nom d'extrait archivé reste pris (POST refusé) : il faut le retrouver avec `GET /native-query-snippet?archived=true` puis le réactiver par `PUT {archived:false}`.
6. **Pièges de Metabase FR** : certaines pastilles de filtre restent en partie en anglais (« Category is not Gizmo », « Product → Category is Gizmo »), c'est l'affichage réel de Metabase. Les nombres gardent le format 2,487 / 62.5. Pour un mois en toutes lettres dans un SQL, passer par un `CASE strftime('%m', …)`, `date_style` ne s'applique pas à une date SQL.
7. **Captures de cartes de tableau de bord** : mettre toutes les cartes sur un seul tableau de bord haut (fenêtre de 2600 px de haut), trier les `boundingBox()` des `[data-testid="dashcard"]` par (y, x) et faire l'union des boîtes voulues. Cela donne 8 images en un seul script. Un tableau de bord `width: 'full'` évite les tables tronquées.
8. **Cartes** (fonds OSM désormais servis par mb.js) : `display: 'map'` avec `'map.type': 'grid'|'pin'`, `'map.latitude_column': 'LATITUDE'`, `'map.longitude_column': 'LONGITUDE'`. Pour la grille, regrouper par lat/long avec `binning: {strategy:'bin-width','bin-width':1}` et attendre environ 3 s que les tuiles chargent. Metabase FR laisse « Grid map » et « Grid » en anglais.

Suggestion pour mb.js : une fonction `mb.sansBarreNav(page)` qui replie `main-navbar-root` (elle s'ouvre sur `/reference/...` et laisse voir les collections des autres agents).
