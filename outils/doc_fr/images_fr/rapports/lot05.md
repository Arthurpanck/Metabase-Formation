# Lot 05 : getting-started et exploration-and-organization (collections)

61 images : **50 remplacee**, **7 impossible**, **4 pro** (0 sans_texte, schema, tiers ou gif).

- **impossible** : `ai-input` (Metabot demande un modèle d'IA connecté, à reprendre lors de la 2e vague « IA »), et les 6 écrans de l'assistant d'installation (`AccountSetup`, `AddDatabaseInfo`, `NewsletterSignup`, `UsageData`, `WelcomeScreen`, `what-will-you-use-metabase-for`) : `/setup` n'est pas accessible sur une instance déjà configurée, il faudrait une instance neuve en français.
- **pro** : `schema-viewer` (explorateur de schéma du Studio de données), `official-collection`, `library`, `verified-icon`.
- Contenu créé : la collection « Prise en main (lot 05) » (id 5) et ses sous-collections « Métriques de l'entreprise » et « Exemples de questions » (copies en français des questions d'exemple), le document 1 « Un beau document », l'utilisateur dominique.lot05@example.com.

## Leçons pour les autres agents
1. **Questions ad hoc** : `/question#<base64>` pour la vue et `/question/notebook#<base64>` pour l'éditeur. Il n'y a pas besoin d'enregistrer de carte, et les captures restent propres (scripts/lot05/commun.js : `adhoc`, `adhocNotebook`).
2. **Sélecteurs v65 utiles** : `query-display-tabular-toggle` ne fonctionne pas, il faut utiliser `getByLabel('Basculer vers les données')`. Les autres : `viz-type-button`, `<Type>-button` (ex. `Camembert-button`), `more-charts-toggle`, `step-summarize-0-0` / `aggregate-step` / `breakout-step`, `step-preview-button`, `question-filter-header` (popover Filtre), `question-row-count` (limite de lignes), `command-palette` (recherche, bouton `Search`), `dimension-list-item` + `dimension-list-item-binning` (sous-menu granularité ou intervalles), `collection-entry-check`, `items-table-head`.
3. **Base d'exemple SQLite** sur ces instances : pas de schéma `PUBLIC` (le SQL s'écrit `"ORDERS"`, `DATE(x,'start of month')`), et `regexextract` échoue à l'exécution (j'ai saisi l'expression dans l'éditeur, mais calculé les données de l'aperçu avec `replace`). Le SQL réel d'une requête MBQL s'obtient avec `POST /api/dataset/native {…, pretty:true}`.
4. **Pièges de la traduction FR officielle**, visibles tels quels à l'écran (ne pas les « corriger ») : « De9finir une limite personnalise9e » dans la limite de lignes, « N''est pas », « Search the contents of natif queries », pastilles de filtre « X is New » ou « Expected Invoice is true ».
5. **Barre latérale polluée** par les collections des autres agents : il suffit de masquer en CSS les entrées `/lot \d\d/` (`masquerAutres` dans commun.js). Si on replie « Bien démarrer » pour une capture, il faut le **redéplier** ensuite, car l'état est enregistré pour le compte admin partagé.
6. **Documents** : on les crée avec `POST /api/document` (ProseMirror, `cardEmbed` avec un `_id`). Les commentaires se créent avec `POST /api/comment` dans la session d'un autre utilisateur, puis on ouvre `/document/<id>/comments/<_id>`. Si « Sauvegarder » s'affiche au chargement, il faut cliquer dessus puis recharger. Méthode reprise du lot 13.
7. **Barre d'actions de sélection** dans une collection : elle propose « Désépingler tout » si les éléments cochés sont épinglés. Pour obtenir « Déplacer », il faut cocher des éléments non épinglés.
8. **Cadrage** : la planche de `mb.comparer` montre les écarts de proportion. Si l'image est trop « dézoomée », il faut réduire la fenêtre (avec le même zoom) plutôt que recadrer plus large.

Suggestion pour mb.js : ajouter une fonction `masquerAutres(page)` commune et une aide `adhoc(query, display, vs)`.
