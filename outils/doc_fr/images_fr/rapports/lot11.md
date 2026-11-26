# Lot 11 : rapport

61 images (Learn : multi-aggregation, searching-tables, field-filters, filters SQL, organizing-sql, sql-case,
sql-variables, compare-times, time-series-comparisons, chart-guide).

| statut | nombre |
|---|---|
| remplacee | 56 |
| gif | 4 |
| pro | 1 (snippet-folder : dossiers d'extraits, Pro/Enterprise) |

Tout ce qui a été créé est rangé dans la collection « Lot 11 – Analyses Learn » (id 5, port 3001). L'extrait SQL
« Commandes et produits » est archivé. Le réglage temporaire du champ Reviews.Product ID (`has_field_values`) a été remis à sa valeur d'origine.
Scripts : `scripts/lot11/` (un script par écran ou par famille d'écrans, avec le mode `x` pour une capture d'exploration).

## Leçons
1. **La CSP de Metabase bloque `element.setAttribute('style', …)`** : un calque injecté (flèche, cadre) reste invisible
   sans erreur. Utiliser `el.style.cssText = …` (CSSOM), qui passe.
2. **La base d'exemple est en SQLite** sur ces instances : `DATE_TRUNC` n'existe pas, utiliser
   `DATE(CREATED_AT, 'start of month')`. Les dates vont de 2025 à 2029 : « année en cours » (2026) n'a pas d'année
   précédente complète, alors filtrer sur 2027 pour les comparaisons d'une année sur l'autre.
3. Popovers v65 (Filtre, pastilles de filtre, sélecteurs) : `page.getByRole('dialog').filter({ visible: true }).last()` ;
   les listes déroulantes Mantine s'ouvrent en cliquant sur `input[value="<valeur affichée>"]` (ex. `Filtre de champ`,
   `Toutes les options`, `Texte`).
4. Éditeur SQL : barre Variables par `[aria-label="variable icon"]` si elle n'est pas déjà ouverte, extraits par
   `[aria-label="snippet icon"]` ; exécution par clic dans `.cm-content` puis `Control+Enter` ; réglages de visualisation
   par `getByTestId('viz-settings-button')`.
5. Tableaux de bord : un `parameter_mapping` posé par API vers un `template-tag` de question SQL peut s'afficher
   « Champ inconnu » en mode édition ; recliquer dessus dans l'interface et choisir la variable règle le problème.
   Bouton d'édition : `getByLabel('Modifier le tableau de bord')`.
6. Plusieurs originaux Learn sont en échelle 1 (≈1100 px de large) : `mb.ouvrir({ echelle: 1 })` donne alors la même
   taille et la même densité que l'original.
7. Écrans disparus en v65 : l'ancienne modale de filtre devient le popover Filtre ; l'icône palette sur la carte d'un tableau de bord
   n'existe plus (réglages des axes faits dans les réglages de la question) ; le graphique de tendance affiche « MdM ».
8. Suggestion pour mb.js : une aide `annoter(page, {x1,y1,x2,y2})` (flèche ou cadre en cssText) éviterait le piège n° 1.
