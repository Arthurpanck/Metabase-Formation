# v2_divers : 2ᵉ vague (assistant d'installation, permissions, dépliage JSON, téléversements CSV)

**13 images, 13 `remplacee`** (0 impossible). Scripts dans `scripts/v2_divers/`.

- Assistant d'installation (instance vierge 3004) : WelcomeScreen, AccountSetup, what-will-you-use-metabase-for,
  AddDatabaseInfo, UsageData, NewsletterSignup. Admin créé : Camille Dupont, demo@example.com / Demo-Pass-2026!, langue fr.
- no-data-access (3004) : « All Users » sans droit de requête sur Sample Database ; utilisatrice Claire Martin
  (claire.martin@example.com / Demo-Pass-2026!), question « Commandes par mois » dans la collection « Marketing Californie ».
- Dépliage JSON (3003, base 2) : tables Postgres `table_avec_json` (id, nom, données_json jsonb) et
  `resultats_enquete_suivi_brut` (empreinte, payload jsonb imbriqué) → table-with-json-column, unfold-json-setting,
  unfolded-fields, unfolded-values.
- CSV (3003, base 2) : collection « Importations CSV » (id 15), modèle « Ventes Magasins » (carte 45) → append-data,
  upload-to-collection. `uploads-settings` remis à null après les captures.

## Leçons
1. **Assistant v65** : plus d'étape « langue » (sélecteur en haut à droite, noms de langues en anglais). Ordre : utilisateur,
   « À quoi allez-vous utiliser Metabase ? », « Ajoutez vos données », préférences d'utilisation (bouton **Terminer**, pas
   Suivant), puis « Tout est prêt ! » (newsletter en bascule + carte IA). **L'utilisateur est créé dès le 1er « Suivant »**
   (`POST /api/setup`) : le reste n'est que de l'état Redux, perdu au moindre plantage du script.
2. **Rejouer l'assistant après coup** : ouvrir `/setup` avec une vraie session admin et intercepter
   `GET /api/session/properties` (`has-user-setup: false`, `setup-token` factice) et `POST /api/setup` (renvoyer
   `{id: <session>}`) : l'interface réelle se rejoue en entier (`setup_rejeu.js`). Pratique si une étape a été ratée.
3. Défilement : le conteneur qui défile n'est pas toujours `window` ; chercher l'ancêtre `overflow-y: auto` et ajouter
   un `div` de rallonge pour pouvoir placer un titre en haut de la fenêtre.
4. **Après le redémarrage de la machine, les séquences H2 des bases applicatives sont en retard** : `POST /api/collection`,
   `/api/upload/csv`… renvoient 500 « Unique index or primary key violation ». Chaque échec fait avancer la séquence :
   relancer en boucle **en s'arrêtant au premier succès** (sinon doublons, à archiver). Pour un CSV, chaque échec laisse une
   table Postgres orpheline : la supprimer puis `sync_schema`.
5. JSON Postgres : la synchro déplie seule les colonnes `jsonb` ; `PUT /api/field/<id> {json_unfolding:false}` fait
   disparaître les champs dépliés (l'inverse + `sync_schema` les recrée). Les identifiants accentués (`données_json`,
   `clé1`) passent sans guillemets et donnent « Données Json → Clé1 ».
6. Utilisateur sans droit de requête : en v65, badge « Lecture seule » et plus de Filtre/Résumer/Éditeur ; marquer
   `PUT /api/user/<id>/modal/qbnewb` sinon la fenêtre « Vous pouvez tester des questions enregistrées » couvre l'écran.
7. Textes que Metabase v65 FR ne traduit pas lui-même : « Connection string (optional) » (formulaire MySQL), noms de
   langues (« French »), « Gérer les uploads », « Uploader des données vers… ». Ils restent dans les images.

Suggestion pour `mb.js` : une option `scroller(locator, y)` qui trouve le bon conteneur de défilement.
