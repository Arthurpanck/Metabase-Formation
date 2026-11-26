# Vague 2 – Postgres, transformations, actions et cartes : rapport

42 images (vague2_postgres_cartes.json : 27, vague2_postgres_cartes_suite.json : 15). Instance http://localhost:3003,
base 2 « Base Postgres (échantillon) ». Scripts : `scripts/v2_postgres/`. Collection : « Vague 2 – Postgres et actions » (id 16).

## Décomptes

| statut | nombre |
|---|---|
| remplacee | 29 |
| pro | 8 |
| impossible | 5 |

- **pro** : inspecteur de transformations (drill-lens, join-problem, transform-inspector, transform-inspector-analysis-warning),
  onglet Dépendances (transform-dependencies), tables modifiables (add-option, create-new-record, edit-table).
- **impossible** : map-tiles (la moitié « tuiles satellite » demande un serveur de tuiles que le navigateur ne joint pas) ;
  les 4 images des actions de données du Studio (interface v65 en grande partie non traduite : « Pick a table for the action »,
  « Change table », « Insert », « Adds a new row… »).

## Contenu créé
Transformations (Studio de données) : Produits avec avis, comptes actifs, Factures entrantes (dossier « Données d’abonnement »),
Pages vues, Sessions, Activité des comptes – enrichie (dossier « Statistiques du site web »), Commandes hebdomadaires ; tags
Lundi 9 h / produit / semaine_5h (et les tags intégrés renommés quotidien, hebdomadaire, mensuel) ; tâches « Lundi 9 h » et
« ETL analyse produit » ; utilisateurs Diane Données et François Finance (propriétaires). Modèles Comptes (46), Enquête (47),
Factures (49) avec actions de base et l’action SQL publique « Mettre à jour le forfait » ; tableau de bord « Application de comptes » (3).
Réglages : `transforms-enabled` remis à false à la fin ; `database-enable-actions` de la base 2 était vide après le redémarrage, je l’ai remis à true.

## Leçons
1. **Transformations en open source v65** : `PUT /api/setting/transforms-enabled {value:true}` suffit ; API `POST /api/transform
   {name, source:{type:'query', query:<MBQL legacy ou native>}, target:{type:'table', schema:'public', name}, collection_id, owner_user_id, tag_ids}`,
   `POST /api/transform/<id>/run`, `/api/transform-tag`, `/api/transform-job {name, schedule (Quartz), tag_ids, ui_display_type}`.
   Dossiers : `POST /api/collection {name, namespace:'transforms'}`. Pages : `/data-studio/transforms/<id>[/run|/settings|/indexes]`,
   `/data-studio/transforms/jobs/<id>`, `/data-studio/transforms/runs`. Onglets OSS : Définition, Exécuter, Paramètres, Index (pas Inspecter ni Dépendances).
2. **Barre latérale du Studio** : un clic en (273, 36) la replie (préférence mémorisée côté serveur) ; `getByLabel(/^Ouvrir la barre latérale/)` la rouvre.
3. **Incrémental** : un MBQL suffit (une requête native exige une variable de table) ; l’interrupteur est un `role=switch` masqué → `click({force:true})`.
   Un index unique sur une jointure 1-n fait échouer l’exécution (« Failed » non traduit dans la liste des exécutions) : choisir une table source à clé unique.
4. **Traductions manquantes v65 FR** : « Failed », « Add filter », « Data actions », « Grid map »/« Grid », la description du cron
   (« at 05:45 AM, Monday through Friday »), tout l’écran des actions de données. « Jobs » et « Runs » sont tous deux traduits « Exécutions ».
   Le filtre de date « 30 jours précédents » des exécutions exclut aujourd’hui (liste vide).
5. **Actions de modèle** : `POST /api/action {type:'implicit', kind:'row/create'|'row/update'|'row/delete', name, model_id}` ; action SQL
   `type:'query'` avec `visualization_settings.fields.<param>.{order, inputType:'select', valueOptions}` ; `POST /api/action/<id>/public_link`
   puis `/public/action/<uuid>`. Page `/model/<id>/detail/actions`, éditeur `/model/<id>/detail/actions/<actionId>`. Le détail d’un
   enregistrement est un panneau latéral (`/model/<id>-slug/<pk>`, bouton `getByLabel('Actions')`).
6. **Bouton d’action** : en édition, `getByLabel('Ajouter une action')`, puis « Choisir une action » ouvre la Bibliothèque d’actions
   (les modèles des autres agents y apparaissent). Les sélecteurs de valeur sont des `input` Mantine : cliquer l’input, pas son texte.
7. **Après le redémarrage, la base H2 de l’instance renvoie des « Unique index or primary key violation »** à la création de
   tableaux de bord / dashcards : relancer la même requête 3 à 6 fois fait avancer la séquence et finit par passer.
8. **Cartes** : les tuiles OSM de mb.js fonctionnent ; question ad hoc `/question#…` avec `display:'map'`, puis
   `getByTestId('viz-settings-button')` ; attendre ~6 s que les tuiles arrivent.

Suggestion pour mb.js : servir aussi un serveur de tuiles satellite (ou un `map-tile-server-url` local) pour map-tiles.png.
