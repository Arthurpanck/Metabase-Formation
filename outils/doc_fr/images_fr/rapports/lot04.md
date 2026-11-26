# Lot 04 : tableaux de bord et premiers pas

61 images : **56 remplacées**, 3 impossibles, 1 pro, 1 gif.

- `impossible` : `id-value.png` (actions de modèle : la base d'exemple H2 n'accepte pas l'écriture, à reprendre en 2e vague) ; `selectable-values.png` (en v65, un filtre ID alimenté par une question ne propose que les colonnes texte, donc impossible d'obtenir ID + libellé Title) ; `dashboard-with-iframe.png` (iframe YouTube vide, pas d'accès à Internet).
- `pro` : `set-filter-values.png` (définir les valeurs de filtre d'un abonnement est payant : l'édition OSS n'affiche qu'une note). Original restauré.
- `gif` : `markdown-cat.gif`.

Scripts : `scripts/lot04/` (aides communes dans `commun.js` : `tableau()`, `texte()`, `titre()`, `visualiseur()`, `ecommerce()`, `siteWeb()`…). Tout le contenu est rangé dans la collection 9, « Tableaux de bord (lot 04) ».

## Leçons
1. **Cartes virtuelles** : `visualization_settings: { virtual_card: { display: 'text' | 'heading' | 'link', … }, text }`. Une carte de lien prend `link: { entity: { id, name, model: 'dashboard' | 'card' | 'table' } }` ou `link: { url }`. Options utiles : `dashcard.background: false`, `text.align_horizontal` et `text.align_vertical`. Variable dans une carte : `parameter_mappings: [{ parameter_id, target: ['text-tag', 'Date'] }]`.
2. **Liaisons de filtres** : ajoutez `{ 'stage-number': 0 }` en 3e élément de `target: ['dimension', champ, {…}]`, sinon le panneau d'édition affiche « Sélectionner… » au lieu de la colonne. Filtres intégrés à une carte : `inline_parameters: [id]` sur la dashcard (PUT après création). Filtres liés : `filteringParameters: [idParent]` sur le paramètre. Pour désactiver l'application automatique : `auto_apply_filters: false`.
3. **Libellés aria v65 (en-tête)** : « Modifier le tableau de bord », « Part » (sic, c'est le bouton Partager), « Abonnements » (`data-testid=dashboard-subscriptions-button` : il n'est **plus** dans le menu …), « Déplacer, mettre à la corbeille, et plus… ». En mode édition : « Ajouter un titre ou une zone de texte », « Ajouter une section » (menuitems « Grille de KPI »…), « Ajouter un filtre ou un paramètre », « Basculer la largeur ». Au survol d'une carte : « Comportement au clic », « Visualiser autrement » (ou « Modifier la visualisation » pour une carte du visualiseur), « Dupliquer », « Remplacer ».
4. **Visualiseur** (« Visualiser autrement ») : `getByRole('dialog').first()`. « Ajouter plus de données » ouvre une recherche (`getByPlaceholder(/Rechercher/)`) ; donnez des noms de cartes **uniques**, car les autres agents créent les mêmes. Le bouton « Sauvegarder » reste désactivé tant que rien n'a changé : basculez une option avant de cliquer. Les cases à cocher des paramètres : `getByText(libellé).locator('xpath=ancestor::*[.//input][1]').locator('input')` puis `click({ force: true })`.
5. **Éditeur (notebook)** : le bouton Aperçu est `getByTestId('step-preview-button')` (pas de libellé aria). Question non enregistrée dans l'éditeur : `/question/notebook#` + base64.
6. Après un clic dans un graphique, le menu d'exploration reste ouvert : un `page.mouse.click()` dans le vide ferme la carte de section qu'on vient d'ajouter (utile pour ôter le flou de sélection). `POST /api/user` renvoie 500 sur l'instance 3000 (collision de clé de collection personnelle) : réutilisez un utilisateur existant.
7. Une image dans une carte Markdown doit être servie par Metabase (`/app/assets/img/apple-touch-icon.png` fonctionne, pas les SVG `metabot-*.svg`, qui dépendent de variables CSS).
8. Suggestion pour `mb.js` : une option `fermerPopovers` et une aide `union(locA, locB, marge)` pour cadrer bouton + menu.
