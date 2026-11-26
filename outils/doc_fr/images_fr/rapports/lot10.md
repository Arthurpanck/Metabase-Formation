# Lot 10 : rapport

61 images, une ligne de journal chacune (`rapports/lot10.jsonl`). Scripts dans `scripts/lot10/`, avec des utilitaires dans `u.js`. Le contenu créé est rangé dans la collection « Formation lot 10 » (id 9).

| statut | nb |
|---|---|
| remplacee | 40 |
| impossible | 9 (pages MongoDB : la base de films n'existe pas sur l'instance, seule la Sample Database est connectée) |
| schema | 5 (cross-db-joins : schémas avec « Database 1/2 », « Data warehouse », etc.) |
| tiers | 3 (MongoDB Atlas) |
| gif | 3 |
| sans_texte | 1 |

## Leçons (Metabase v65 FR)
1. **Question non enregistrée dans l'éditeur** : `/question/notebook#<base64>`. L'éditeur à 1100 px de large ne passe pas en colonnes empilées ; à 800 px, il le fait. Pour une image originale petite mais très dense, capturer à 1100 px puis passer `{ largeurMax: N }` à `capturer`.
2. **Étapes vides** : en v65, les étapes Filtre et Résumer vides ne s'affichent plus, on voit des boutons d'action à la place. Pour ajouter une étape, cliquer `getByRole('button', {name:'Filtre'}).filter({hasText:'Filtre'}).last()` ; son popover s'ouvre tout seul. Pour l'aperçu d'une étape : `getByTestId('step-preview-button')`.
3. **Bugs de traduction FR v65 à connaître** : la pastille de filtre affiche « is not » et « is » en anglais. L'opérateur s'affiche « N''est pas » (apostrophe doublée) : le sélectionner avec `getByText(/^N.+est pas$/)`. Le libellé du pilote MongoDB « Paste your connection string » n'est pas traduit, et la chaîne de connexion est masquée (champ mot de passe).
4. **Éditeur d'expression** : `.cm-content` puis `keyboard.type(...)` (les parenthèses et guillemets fermants s'ajoutent tout seuls). Le nom se saisit dans `getByTestId('expression-name')`. Dans le résumé : bouton Résumer, puis « Expression personnalisée ».
5. **Tableau de bord** : on entre en édition avec `getByLabel('Modifier le tableau de bord')`. Au survol d'une carte : `getByLabel('Comportement au clic')` et `getByLabel('Visualiser autrement')`. Ce dernier ouvre le nouveau visualiseur (« Ajouter plus de données », puis `input[placeholder*="echercher"]`, puis `getByLabel('Combiné')`). Un `click_behavior` posé par l'API dans `column_settings` n'a pas été reconnu : passer par l'interface.
6. **URL v65 utiles** :
   - `/table/<t>/detail/<id>` : vue détail d'un enregistrement ;
   - `/reference/databases/1/tables/<t>/fields` : référence de la table ;
   - `/admin/datamodel/database/1/schema/1:PUBLIC/table/<t>/field/<f>` : métadonnées d'un champ ;
   - `/model/<id>/metadata` : métadonnées d'un modèle, onglet « Colonnes ». L'interrupteur « Faire remonter les enregistrements individuels… » n'apparaît que si le modèle contient sa clé primaire.
   - La recherche est une palette sans `role=dialog` ; on la cadre en remontant depuis `document.activeElement`.
   - Les filtres liés passent par `filteringParameters` dans les paramètres du tableau de bord. Le badge « Filtre 1 » (`filters-visibility-control`) affiche les pastilles de filtre d'une question.
7. **Après le redémarrage**, `POST /api/collection` renvoie une erreur 500 (violation de clé primaire, séquence H2) sur le port 3001. Créer les cartes dans une collection existante.

## Suggestions pour mb.js
- Ajouter une fonction `union()` ou `cadre(locators, marge)` (voir `u.js`).
- Ajouter un utilitaire `notebook(query)` qui ouvre `/question/notebook#…`.
