# Lot 08 : rapport

61 images (pages Learn : administration, autorisations, visite de Metabase, prochaines étapes). Scripts : `scripts/lot08/`.

| statut | nombre |
|---|---|
| remplacee | 38 |
| pro | 14 (analyses d'utilisation ×5, sécurité lignes/colonnes ×7, attributs utilisateur, graphe de dépendances) |
| schema | 4 |
| impossible | 2 (`no-data-access` : il faudrait retirer les droits de Tous les utilisateurs ; `upload-to-collection` : menu remplacé par une fenêtre et import CSV désactivé) |
| gif | 2 |
| tiers | 1 (`embed-example`) |

`example-question-with-map` a d'abord été classée `impossible` (pas de tuiles), puis refaite quand mb.js a servi les tuiles. Dans le journal, c'est la dernière ligne d'une image qui compte.

## Leçons
1. **Autorisations sans rien casser** : on fait les changements dans l'interface sans cliquer sur « Enregistrer les modifications ». L'état non enregistré reste quand on navigue dans l'application (vue par groupe ↔ vue par table). Les groupes temporaires (Canoes, Sailboats, Customers) sont créés puis supprimés par l'API (`scripts/lot08/groupes.js`). En OSS, il n'y a que la colonne « Créer des requêtes ». Le bandeau « Obtenir des permissions avancées » se masque (`perm-commun.js`).
2. Si on passe un groupe à « Non » alors que Tous les utilisateurs a plus de droits, une fenêtre « Révoquer l'accès… » s'ouvre : il faut la valider (bouton `Révoquer l'accès`). Au niveau d'une table, c'est d'abord la fenêtre « Modifier l'accès… en Granulaire » qui s'ouvre (bouton `Changer`).
3. **Carte verrouillée sur un tableau de bord** : on met une sous-collection de sa propre collection à `none` pour le groupe 1 avec `PUT /api/collection/graph {revision, groups:{1:{<id>:'none'}}}`, puis on se connecte avec un utilisateur créé pour l'occasion (session par `POST /api/session`). Ça ne touche que cette collection.
4. Sélecteurs v65 : menu « … » d'une question = bouton `Déplacer, mettre à la corbeille, et plus…`, puis menuitem `Créer une alerte`. Le bouton de recherche a le nom accessible `Search`, et la palette n'a pas de rôle dialog (cadrage fixe). Les icônes de l'éditeur SQL sont des `svg[aria-label="snippet icon" | "variable icon" | "reference icon" | "play icon"]`. Pour l'icône référence, un clic aux coordonnées de la souris est plus fiable. La barre Référence s'ouvre sur la liste des bases : il faut cliquer « Sample Database », puis la table.
5. **Texte de traduction défectueux** : « À propos de quoi voulez-vous être alerté ? » contient un caractère de contrôle U+000F qui s'affiche comme un carré. Je l'ai remplacé dans le DOM par une espace insécable avant la capture (`alerts.js`). À corriger dans la traduction de Metabase ?
6. **Contenu d'exemple en anglais** : j'ai copié le tableau de bord « E-commerce Insights » (`POST /api/dashboard/1/copy`, puis `card.title`, textes, noms des filtres et des onglets traduits ; `ecommerce-fr.js`). Le `PUT /api/dashboard` doit inclure `tabs`, sinon erreur 500 (clé étrangère d'onglet). Le titre de la barre « Comportement au clic » vient du nom de la carte et non de `card.title` : j'ai dû remplacer la carte par une copie française. Les légendes Revenue/Orders (noms de métriques) restent en anglais.
7. Dans la barre latérale, les collections des autres agents se masquent par le DOM (`masquer.js` ; penser à garder « Corbeille », dont le lien contient `/collection/`). Les radiographies (« Here's a quick look… », « Summary ») restent en anglais dans Metabase FR. En v65, « Enregistrer ceci » range le tableau de bord directement dans « Automatically Generated Dashboards ».
8. Nettoyage fait (`nettoyage.js`) : collection Automatically Generated Dashboards, extrait SQL, modèle indexé (ses enregistrements apparaissaient dans la recherche de tout le monde) et segments archivés, utilisateur lecteur désactivé, groupes supprimés. Le reste est rangé dans la collection « Lot 08 – Administration ».

Suggestion pour mb.js : une fonction `remplacerCaracteresInvisibles(page)` (U+000F, U+202F) et une option `sansPub` qui masquerait aussi le bandeau des permissions avancées.
