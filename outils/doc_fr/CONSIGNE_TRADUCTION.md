# Consigne commune aux traducteurs de la documentation Metabase (doc_fr/)

Tu traduis en français des **segments** extraits du HTML rendu de metabase.com (docs « latest » et tutoriels Learn).
Tu traduis toi-même : aucun service de traduction externe, aucun accès réseau nécessaire.

## Entrée / sortie
- Entrée : `~/travail_doc/a_traduire/<page>.json` → `{"page", "url", "segments": [{"id": 0, "en": "..."}, …]}`.
- Sortie : `~/travail_doc/traduit/<page>.json` (même chemin relatif) → un objet JSON `{"0": "…", "1": "…"}` :
  **une entrée par id, aucun oubli**, UTF-8, JSON valide (guillemets `"` échappés `\"` dans les chaînes).
- Contrôle obligatoire après chaque fichier, à corriger jusqu'à « OK » :
  `python3 outils/doc_fr/doc_fr.py controler --pages <page>` (depuis la racine du dépôt ; plusieurs pages séparées par des virgules).
- Écris fichier par fichier (pas tout à la fin) : le travail doit survivre à une interruption. Si un fichier de sortie existe
  déjà et passe le contrôle, passe au suivant.

## Format des segments
- Les balises sont simplifiées : `<a k="0">Join data</a>`, `<code k="1">customer_id</code>`, `<img k="2"/>`, `<br k="3"/>`.
  **Garde exactement les mêmes balises avec les mêmes `k`** (tu peux les déplacer dans la phrase, jamais en ajouter,
  en supprimer ni en fusionner). Les balises auto-fermantes restent auto-fermantes.
- Le contenu de `<code>`, `<kbd>`, `<samp>`, `<var>` est recopié **à l'identique** (le contrôle le vérifie).
- Les entités `&amp;` `&lt;` `&gt;` restent des entités. Ne mets pas de retour à la ligne.
- Un segment peut être un attribut (alt d'image, title, meta description, titre de page « … | Metabase Documentation »
  → « … | Documentation Metabase »).

## Ce qu'on ne traduit pas
Code, SQL, noms de fonctions d'expression (`Sum`, `CountIf`, `datetimeAdd`…), variables d'environnement
(`MB_…`), noms d'API, d'endpoints, de paramètres, de fichiers, valeurs littérales, noms de produits et de bases
(Metabase, Metabot, PostgreSQL, Snowflake, Slack…), noms des tables/colonnes de la base exemple (Orders, Products,
People, Reviews, `CREATED_AT`…). Les noms d'offres : Open Source, Starter, Pro, Enterprise, Metabase Cloud.

## Terminologie : libellés officiels de l'interface française
Source : glossaire officiel extrait de l'image Metabase (`i18n/actuel/fr.json`). Pour un libellé d'interface cité
(bouton, menu, réglage), cherche-le :
`python3 outils/i18n/glossaire.py chercher "Join data" "Add a filter"` et emploie la traduction officielle.
Quand la doc cite un libellé d'écran en gras ou entre guillemets, écris le libellé français officiel (et garde la
mise en forme). Dans le texte courant, on emploie les mêmes mots, en minuscules.

| Anglais | Français |
|---|---|
| question / saved question | question / question enregistrée |
| dashboard | tableau de bord |
| collection, personal collection, Our analytics | collection, collection personnelle, Nos analyses |
| model / metric / segment / measure | modèle / métrique / segment / mesure |
| query builder | constructeur de requêtes (l'éditeur graphique) |
| editor (notebook editor), query editor | éditeur, éditeur de requêtes |
| native query, SQL editor | requête native, éditeur SQL |
| Summarize / Group by / Filter / Sort / Limit | Résumer / Regrouper par / Filtre / Trier / Limiter |
| Join data / join (n.) | Joindre des données / jointure |
| left outer / inner / full outer join | jointure externe gauche / jointure interne / jointure externe complète |
| custom column / custom expression | colonne personnalisée / expression personnalisée |
| SQL snippet | extrait SQL |
| transform | transformation |
| Data Studio, Library | Studio de données, Bibliothèque |
| table metadata | métadonnées des tables |
| field / column / row / table | champ / colonne / ligne / table |
| entity key / foreign key / semantic type | clé d'entité / clé étrangère / type sémantique |
| field filter | filtre de champ |
| visualization, pivot table | visualisation, tableau croisé dynamique |
| chart types : Line, Bar, Area, Combo, Row, Pie, Scatter, Waterfall, Funnel, Trend, Gauge, Progress, Map, Number, Detail | Courbe, Barres, Aire, Combiné, Barres horizontales, Camembert, Nuage de points, Cascade, Entonnoir, Tendance, Jauge, Progression, Carte, Nombre, Visualisation détaillée |
| drill-through | exploration (drill-through) |
| X-ray | radiographie |
| alert / dashboard subscription | alerte / abonnement au tableau de bord |
| permissions, data permissions, collection permissions | autorisations ; permissions de données ; permissions de collection |
| groups / people | groupes / personnes |
| Admin settings / Admin | paramètres d'administration / Admin |
| embedding, static embedding, modular embedding, guest embedding | intégration, intégration statique, intégration modulaire, intégration en mode invité |
| public sharing / public link | partage public / lien public |
| row and column security | sécurité au niveau des lignes et des colonnes |
| connection impersonation | usurpation d'identité de connexion |
| database routing | routage de base de données |
| caching | mise en cache |
| sync / scan / fingerprinting | synchronisation / analyse / empreinte (fingerprinting) |
| usage analytics | analyses d'utilisation |
| trash, bookmarks, verified, official collection | corbeille, favoris, vérifié, collection officielle |
| uploads / upload a CSV | importations / importer un CSV |
| documents, data apps | documents, applis de données |
| click behavior, linked filters, cross-filtering | comportement au clic, filtres liés, filtrage croisé |
| tab (dashboard) | onglet |
| text card / heading card / link card | carte de texte / carte de titre / carte de lien |
| timeline / event | chronologie (Timeline dans l'interface) / événement |
| SSO, API key | authentification unique (SSO), clé API |
| Docs / Learn / tutorial / cheat sheet | Documentation / Learn / tutoriel / aide-mémoire |
| Previous / Next / On this page / Return to top | Précédent / Suivant / Sur cette page / Retour en haut |
| Further reading / Related reading | Pour aller plus loin / Lectures connexes |

## Style
- Français naturel et professionnel, vouvoiement (« vous »), phrases fidèles au sens, rien d'omis ni d'ajouté.
- Typographie française : espace insécable avant `: ; ? !` (utilise une espace normale, c'est accepté), guillemets « … »,
  apostrophe typographique ’ acceptée. Majuscule seulement en début de titre (« Joindre des données », pas « Joindre Des Données »).
- Titres courts et naturels ; les titres de pages et de la barre latérale doivent rester cohérents entre eux :
  consulte `~/travail_doc/traduit/_commun.json` (navigation déjà traduite) quand un titre de page y figure.
- Les mentions de plans payants (« Pro and Enterprise plans ») : « offres Pro et Enterprise ».
