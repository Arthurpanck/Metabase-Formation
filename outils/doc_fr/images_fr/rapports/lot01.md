# Lot 01 : rapport

61 images (docs/latest/questions/images/…). Scripts dans `scripts/lot01/` (outils communs `commun.js`, `explo.js`), collection « Captures lot 01 » (id 7).

| statut | nombre |
|---|---|
| remplacee | 52 |
| impossible | 4 : map-tiles (pas de tuiles satellite), cumulative-multiple-datetimes (pas de 2e date-heure « Viewed At »), metrics-explorer-time-bucket et metrics-explorer-time-bucket-comparison (le réglage du compartiment temporel par métrique n'existe plus dans la barre Ventiler v65) |
| tiers | 2 : pivoted-results, unpivoted-results (tableur) |
| pro | 2 : check-dependencies, library-data-picker |
| schema | 1 : group-by-week-of-year |

## Leçons
- **Notebook** : chaque étape est `[data-testid^="step-<filter|join|summarize|sort|expression>"]`. Ses `action-buttons` (Filtre, Résumer…) sont à l'intérieur : arrête le cadrage à `action-buttons.y - 8`. Aperçu d'une étape : survol de l'étape, puis `getByTestId('step-preview-button')`.
- **Question SQL non enregistrée** : `/question#base64({dataset_query native, display, parameters})`, puis `getByTestId('run-button')`. Barre latérale des variables : `[data-testid="native-query-editor-action-buttons"] .Icon-variable`. Extraits : `.Icon-snippet`. Aperçu : `getByLabel('Prévisualiser la requête')`. Une valeur de filtre se passe dans l'URL : `/question?category=Widget#…`. SQL de la base d'exemple = SQLite (`DATE(x,'start of month')`).
- **Extrait SQL dans une requête** : template-tag `{"snippet: Nom": {type:'snippet','snippet-name','snippet-id'}}`. Pour déplier un extrait dans la barre, cliquer le `Icon-chevron` de sa ligne (un clic sur le nom l'insère dans l'éditeur).
- **Explorateur de métriques** : `/explore#` + base64 `{"f":[{"t":"metric","i":<id>}]}`. Saisie dans `.cm-content`, bouton `Exécuter`. Barre Ventiler : cliquer « Heure » en bas. Seules les dimensions **ajoutées dans l'onglet Dimensions** de la page `/metric/<id>` (« Dimensions disponibles », recherche, clic, « Terminé ») servent à ventiler et à filtrer. Il n'y a pas d'API simple pour ça : il faut passer par l'interface.
- **Annotations (cadres, flèches)** : un `<svg>` ajouté au `body` est rendu à 300×150 (le CSS de Metabase l'écrase). Utiliser des `div` en `position:fixed` (bordure + `border-radius`, triangle en CSS) : voir `annoter()` dans `commun.js`.
- **Export PNG réel** (logo « Créé avec Metabase ») : téléchargement par `page.waitForEvent('download')`, puis `page.setContent('<img src="data:…">')` affiché à moitié taille, puis `mb.capturer` du `<img>`.
- **Pollution par les autres agents** : l'autocomplétion `{{#…}}` et les listes de recherche montrent tout le monde. Donne aux contenus un préfixe rare (« Kiosque … »).
- **Pièges v65 FR** : le nom par défaut de « cum-count » s'affiche corrompu (« Nombre cumule9 »), donc nomme l'agrégation avec `aggregation-options`. L'infobulle « Auto-format » n'est pas traduite. Le bouton Partager du tableau de bord a l'aria-label « Part ». `getByText('Explorer')` sur `/metric/<id>` est parfois masqué par la page (utilise l'URL `/explore#…`).

Suggestion pour mb.js : une option `capturer(..., {echelle})` ou une aide « afficher une image téléchargée » éviterait le détour par setContent.
