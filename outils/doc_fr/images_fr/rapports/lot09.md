# Lot 09 : rapport

Instance : http://localhost:3001. Collection « Visite et tableaux de bord (lot 9) » (id 8). Utilisateur non admin : camille.lot09@exemple.fr (pour la page d'accueil).
Scripts : `scripts/lot09/` (un par image ; aides réutilisables : `tdb-filtrage.js`, `edition.js`, `comportement.js`, `filtre-relie.js`, `clients.js`, `tableau.js`, `notebook.js`, `cd.js`, `sql.js`, `adhoc.js`, `utilisateur.js`).

## Décomptes (61 images)
| statut | nb |
|---|---|
| remplacee | 43 |
| gif | 10 |
| impossible | 7 |
| pro | 1 |

Impossibles (pour la 2e vague) : 5 images `action-dashboard/*` (la base d'exemple H2 ne gère pas les actions : ni onglet Actions, ni bouton d'action), `tour-of-metabase/metabot.webp` (aucun fournisseur d'IA connecté), `tour-of-metabase/transform.webp` (transformations : base en écriture requise). Pro : `tour-of-metabase/library.webp` (Bibliothèque / couche sémantique).

## Leçons pour les autres agents
1. **Filtres de tableau de bord créés par l'API** : la cible doit être `['dimension', ['field', id, opts], { 'stage-number': 0 }]`. Sans `stage-number`, l'écran de liaison affiche « Champ inconnu » en rouge.
2. **Mode édition d'un tableau de bord** : `[aria-label="pencil icon"]`. Sur une carte survolée, les boutons ont un `aria-label` FR (« Comportement au clic », « Ajouter un filtre », « Visualiser autrement »…). La barre latérale : `getByTestId('click-behavior-sidebar')`. Les filtres en édition : `getByTestId('edit-dashboard-parameters-widget-container')`. Le menu des filtres : `getByLabel('Ajouter un filtre ou un paramètre')`.
3. **Comportement au clic par colonne (tableau)** : la clé de `column_settings` qui marche est `'["ref",["field",14,null]]'` (pas `'["name","PRODUCT_ID"]'`). Pour la destination personnalisée vers un tableau de bord, le plus sûr reste de la choisir dans l'interface (« Tableau de bord » → collection → nom).
4. **Éditeur SQL v65** : il est replié à l'ouverture (`[aria-label="expand icon"]` pour l'ouvrir). Il ouvre alors la référence des données (« 9 undefined dans 4 undefined », plus les collections des autres agents) : on la ferme avec `getByTestId('sidebar-right').locator('[aria-label="close icon"]')`. Les variables s'ouvrent par `[aria-label="variable icon"]`. Pour remplir les filtres : `?ID=34` dans l'URL de la question.
5. **Chronologie (événements)** : l'icône d'un événement est limitée à star, cake, mail, warning, bell, cloud… (pas de `balloons`). On affiche les événements avec `[aria-label="calendar icon"]` dans le pied de la question, puis on coche la chronologie. Les données de la base d'exemple vont de 2025 à 2029 : prends des dates de cette période.
6. **Réglages d'une colonne de tableau** : clic sur `getByTestId('header-cell').filter({hasText})`, puis `[data-position]` filtré sur « Filtrer par cette colonne » → `[aria-label="gear icon"]`. Infobulle : « Formatage des colonnes ». Les titres et mini barres se règlent par `column_settings['["name","sum"]']` / `'["name","sum_2"]'` (`column_title`, `show_mini_bar`, `currency_in_header:false`).
7. **Question non enregistrée** : `/question#` + base64 ; pour le notebook, `/question/notebook#` + base64. L'aperçu d'une étape : `getByTestId('step-preview-button')`. La table People contient la colonne Password, absente des originaux : liste les `fields` explicitement.
8. **Accueil** : un utilisateur neuf voit « éléments populaires » au lieu des radiographies. Les collections des autres agents de la barre latérale ont été masquées par `page.evaluate` (affichage seulement).

## Suggestions pour mb.js
- Ajouter une aide `mb.edition(dashId)` (ouvrir puis passer en mode édition) et `mb.adhoc(query, display)` (URL base64), dont presque toutes les captures de tableau de bord ont eu besoin.
