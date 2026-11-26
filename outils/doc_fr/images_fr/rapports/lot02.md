# Lot 02 : rapport

61 images, une ligne de journal chacune (`rapports/lot02.jsonl`). Scripts : `scripts/lot02/`. Tout le contenu créé est rangé dans la collection « Captures lot 02 » (id 6).

| statut | nombre |
|---|---|
| remplacee | 53 |
| schema | 3 (week-iso, week-us, week-instance : calendriers dessinés) |
| sans_texte | 2 (gondola-line-chart ; funnel-as-sql, refaite puis restaurée car il n'y a que du SQL et des données) |
| pro | 1 (custom-viz-calendar-heatmap : visualisations personnalisées) |
| impossible | 2 (region-maps, select-region-map : il faut une carte GeoJSON personnalisée du Brésil, indisponible hors ligne) |

## Leçons pour les autres agents
1. **Scripts génériques par famille d'écran** : un seul script avec une table de cas fait gagner beaucoup de temps (`_graph.js` : 14 graphiques ; `_resume_sidebar.js` : graphique ou table avec la barre Résumer ; `_funnel.js`, `_gauge.js`, `_carte.js`, `_boxplot.js`).
2. **Sélecteurs v65 utiles** : `step-data-0-0`, `step-join-0-0`, `step-summarize-0-0` puis `getByTestId('step-preview-button')` pour les aperçus ; `action-buttons` ; `viz-settings-button` ; `<Série>-settings-button` (popover d'une série) ; `settings-<colonne>` (format de la mesure de l'entonnoir) ; `header-cell` ; `view-footer` et `qb-header` pour cadrer la zone du graphique ; `getByLabel('add icon')` pour le « + » d'un regroupement.
3. **Onglets des réglages** : `getByText('Données')` renvoie d'abord un `h4` caché, donc ajouter `.filter({ visible: true })`. Les noms des onglets changent selon le graphique : jauge = « Plages » / « Mise en forme » ; nombre = « Mise en forme » / « Couleurs conditionnelles ».
4. **Annotations injectées** : la CSP de Metabase bloque les attributs `style=` passés par `innerHTML`. Il faut créer les éléments avec `createElement`/`createElementNS` et remplir `el.style` (CSSOM), sans oublier `document.body.appendChild(svg)`.
5. **Requêtes par l'API** : la base d'exemple tourne sous SQLite. Pour une condition de jointure « 1 = 1 », MBQL legacy n'accepte pas `['=', 1, 1]` (« Unknown Field »). Il faut passer par l'interface : clic sur le côté gauche, « Expression personnalisée », `Control+A`, taper `1`, puis « Mettre à jour ». Deux regroupements dans une table donnent un tableau croisé automatique : `'table.pivot': false`. Les cartes à épingles sont rendues en tuiles s'il y a beaucoup de points : `'map.pin_type': 'markers'` pour avoir des `.leaflet-marker-icon` à survoler. Le cadrage se fixe avec `map.center_latitude`, `map.center_longitude` et `map.zoom`.
6. **Popovers** : attendre environ 800 ms après l'ouverture (l'animation fausse le `boundingBox`). Éloigner la souris ou la placer sur l'élément voulu avant la capture, sinon une infobulle ou un survol parasite apparaît. Pour un sous-popover (classes de Longitude), il faut une fenêtre assez large (1500) et haute (1400), sinon il recouvre la ligne survolée.
7. **Traductions bancales de Metabase FR** (réelles, gardées telles quelles) : « Aujourd''hui », « Le » pour « On » (points sur les lignes), « Step: » non traduit dans l'infobulle de l'entonnoir, dates « septembre 30, 2020 ».

## Suggestions pour mb.js
- `mb.annoter(page, [{fleche|texte…}])` : un utilitaire d'annotation compatible avec la CSP.
- Une option `cadre: 'viz'` dans `capturer` pour la zone entre `qb-header` et `view-footer`, qui revient très souvent.
