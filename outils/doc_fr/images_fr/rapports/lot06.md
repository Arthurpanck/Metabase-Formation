# Lot 06 : rapport

61 images, toutes journalisées (`rapports/lot06.jsonl`). Scripts : `scripts/lot06/`. Contenu créé : collection « Exploration et modélisation (lot 6) » (id 7) et ses sous-collections « Recherche spatiale », « Équipe produit », « Un aperçu des commandes ».

| statut | nombre |
|---|---|
| remplacee | 32 |
| impossible | 21 |
| pro | 6 |
| gif | 1 |
| sans_texte | 1 |

Les 21 `impossible` :
- 15 écrans d'actions ou de tables modifiables : ils demandent une base en écriture (Sample Database est en SQLite, en lecture seule). Ils sont à reprendre en 2e vague.
- 4 écrans de dépliage JSON : il faudrait une base PostgreSQL ou MySQL avec une colonne JSON.
- 1 écran de téléversement (append-data) : il n'y a aucune base où téléverser.
- 1 écran Metabot (glossary.png) : aucun fournisseur d'IA n'est configuré.

## Leçons (v65)
1. **Menus et popovers** : dans le constructeur de requêtes et le formulaire de segment, les popovers se trouvent avec `page.getByRole('dialog').last()`. `[data-position]` ne les trouve pas toujours. Le sélecteur de table du segment ouvre d'abord « Éléments récents / Bases de données » : il faut cliquer sur « Bases de données » avant de choisir la table.
2. **Studio de données** (`/data-studio`) : il remplace l'admin « Métadonnées des tables » pour les tables et les champs. L'URL d'un champ est `/data-studio/data/database/1/schema/1:/table/3/field/18`, et l'aperçu du champ s'ouvre avec le bouton `aria-label="Aperçu"`.
   - Les segments existent encore à l'ancien endroit : `/admin/datamodel/segments`, `/admin/datamodel/segment/create` et `/admin/datamodel/segment/<id>`. Ce dernier affiche l'encadré « Raison des modifications ».
   - Dans le studio, le bouton « Publier » et la « Couche sémantique » sont réservés à Pro.
   - Si tu fermes la barre latérale du studio, rouvre-la : son état est mémorisé.
3. **Chronologies** : utilise `POST /api/timeline` puis `POST /api/timeline-event`. Les icônes possibles sont star, cake, mail, warning, bell, cloud, info, note et event (pas de « balloons »).
   - Pour lister les chronologies d'une collection : `GET /api/timeline?include=events`, filtré sur `collection_id`.
   - Le panneau des événements d'une question s'ouvre avec le dernier bouton de `view-footer`.
   - Pour survoler une icône d'événement, interpole x entre deux libellés de l'axe (textes SVG de `chart-container`, à rogner avec `trim()`). L'icône est environ 14 px au-dessus des libellés.
4. **Menu d'exploration d'un point** : sur un graphique en courbes, calcule y à partir des graduations de l'axe et de la vraie valeur (`POST /api/dataset`), puis clique en balayant quelques pixels jusqu'à voir « Insights automatiques… ».
5. **Pollution par les autres agents** : masque les collections des autres dans la barre latérale avec un `page.evaluate` sur `[data-testid=sidebar-collection-link-root]` (`closest('li').style.display = 'none'`).
   - Glossaire (`POST`/`DELETE /api/glossary`) et notes de table (`PUT /api/table/3`) : crée le contenu, capture, puis supprime ou restaure dans un `finally`.
6. **Segments par API** : `definition` doit être une requête complète, `{database, type: 'query', query: {...}}`, sinon on obtient une erreur 400 « :lib/type ».
7. **Vue détaillée** : en v65, un clic sur un ID ouvre un panneau latéral. Pour la version pleine page, utilise `/table/3-products/detail/146` (lien « Ouvrir en pleine page »).
8. **Textes restés en anglais dans Metabase FR v65** (à signaler, pas à corriger) :
   - le libellé de recherche « Search the contents of natif queries » ;
   - les titres générés des radiographies (« Here's a quick look at… », « Summary ») ;
   - l'entrée « Data actions » du studio.

Suggestion pour mb.js : ajouter un utilitaire `masquerAutresCollections(page, garder)` et un `popover(page)` qui renvoie `getByRole('dialog').last()`.
