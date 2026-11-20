# Partie A (0 → 207,93 s) : notes du scénario

Instance de mise au point : http://localhost:3001 (mb1, Metabase 0.65.6.1 FR, viewport 1600×827 à dpr 1,5).
Instants = `storyboard.actions` (t_arrivee / t_clic, 4 i/s), vérifiés sur mes planches de l'original
(`travail/from-power-bi-to-metabase/scen_A/orig/`, 1 i/s sur 76-116 s et 146-208 s).
Fichiers : `scenes_a.js` (scènes `a_amorce`, `a_bases`, `a_metadonnees`, `a_ajout`, `a_transition`, `a_nouveau`, `a_editeur`,
`a_resultat`). Essais : 6 explorations (`x01`-`x06`), 10 essais `--debug` (`d01`-`d10`) et 2 prises `--record` de contrôle sur
un Xvfb privé (:91, `scen_A/raw_a.mkv`, `raw_a2.mkv`) ; d09 (`--explore`) et d10 = deux TERMINÉ de suite avec le code final (compte
neuf + `--reset` avant chaque). La 1re prise a montré des bulles d'URL de Chrome : corrigé (point 1 ci-dessous) ; la 2e (code final)
n'en a plus.

## Mise en place (`a_amorce`, invisible, avant `anchor(0)`)
1. **Aucune bulle d'URL de Chrome** (`SANS_BULLE`, script d'initialisation de la page) : chaque `<a href>` perd son `href`
   (gardé dans `data-href`, `role="link"` et curseur main conservés), remis au `mousedown` du clic puis retiré 30 ms après.
   Sans cela, la prise montrait « localhost:3001/browse/databases », « /table/6-accounts », « /admin », « /admin/datamodel/… »,
   « /collection/2-examples », « /question/28-… » en bas à gauche (survols et pages qui changent sous le curseur).
   Générique : pourrait passer dans `moteur.js` (option de `config.json`) si d'autres projets en ont besoin.
2. `corrigerTraduction` (copie de celle de `how-to-use-dashboard-filters`, sans la correction des trimestres) : « Aujourd''hui »
   (raccourcis de date du filtre, visible 179,3-180,35 dans le zoom) devient « Aujourd'hui ». Désactivable : `TRADUCTION_BRUTE=1`.
3. **Type sémantique de `ACCOUNTS.PLAN` remis à « Aucun »** par l'API (`PUT /api/field/:id`, champ trouvé par son nom). La base
   d'exemple 0.65 a « Catégorie » par défaut, et chaque prise le repasse à « Catégorie » : sans cela, la scène 105,4-106,9
   ne change rien. *À déplacer dans `preparer_donnees.py --reset` si le principal préfère* (aucun autre changement de données).
4. Visites, de la plus ancienne à la plus récente : table Accounts, question « Abonnements actifs par mois », « Mon super tableau de
   bord », table Analytic Events, table Invoices ; attente de `/api/activity/recents?context=views` (2 à 12 s).
5. Retour à `/`, barre latérale ouverte, curseur en (470, 560) ; `recaler(0)`, `anchor(0)`. Puis rien jusqu'à 77,5 (écran caché).
Les objets sont retrouvés par leur nom (ids propres à chaque instance) : « Mon super tableau de bord » vient de `preparer_donnees.py`.

## Scènes (t = original)
| Scène | Plage | Actions |
|---|---|---|
| `a_bases` | 77,5 → 92,2 | accueil fixe ; « Bases de données » (barre latérale, section DONNÉES) arrivée 81,4 / clic 81,52 → page « Bases de données » 82,1 ; tuile « Sample Database » 83,9 / 84,25 (sur son icône : le nom ouvre une infobulle) → tables 84,35 ; tuile « Analytic Events » 85,05 / 85,45 → table 86,1 (barre latérale refermée par `[`, comme l'original) ; main posée sur la 4ᵉ ligne (860, 286) à 86,6, immobile jusqu'à 92,2 |
| `a_metadonnees` | 92,2 → 108,7 | bouton « Paramètres » (grille en haut à droite) 93,4 / 93,65 → menu 93,9 ; « Admin » survolé 94,9, clic 96,55 → admin 96,7 ; onglet « Métadonnées des tables » 98,3 / 98,4 → 98,6 ; survol de « Sample Database » 99,4 → 100,85 (sans clic) ; « Accounts » 101,95 / 102,65 → champs 102,75 ; clic sur la carte « Plan » 104,6 / 104,75 → panneau « Paramètres du champ » 105,0 ; champ « Type sémantique » 105,35 / 105,4 ; molette dans la liste 105,7 → 106,4 jusqu'à « Commun » ; « Catégorie » 106,75 / 106,9 → toast « Type sémantique de Plan mis à jour » 107,1 ; bouton de l'appli (grille de la barre d'admin) 107,85 / 107,95 → « Appli principale » 108,62 → accueil 108,7 (toast masqué au changement de page) |
| `a_ajout` | 108,7 → 114,5 | accueil SANS barre latérale (comme l'original) ; main à droite de « + Nouveau » 109,4 ; bouton menu (burger) 110,8 / 110,95 → barre ouverte 111,1 ; « Ajoutez vos données » 111,85 / 112,0 → fenêtre « Ajouter des données » 112,2 ; onglet « CSV » 113,0 / 113,15 → « Importer des fichiers CSV » 113,3, tenu jusqu'au rectangle de la carte (114,5) |
| `a_transition` | 115,07 → 147,0 | sous la carte « Workflow » / Power BI : Échap, `goto('/')`, barre ouverte, curseur (420, 545) ; ancres `grille(115.1)` = 115,071 / 115,098, puis `anchor(147.0)` |
| `a_nouveau` | 147,0 → 171,3 | « Examples » (barre latérale, BIEN DÉMARRER) 152,55 / 153,05 → collection 153,6 ; main dans la liste 154,8 ; molette ↓ 154,9 → 156,3 (700 px), ↑ 156,8 → 158,2 ; « + Nouveau » 160,5 / 160,65 → menu 161,1, main immobile jusqu'à 168,55 ; « Question » 168,55 / 168,8 → éditeur + liste « Sample Database / Nos analyses / Parcourir tout » 169,1 ; « Sample Database » 169,9 / 170,0 (étape en plus) ; « Orders » 171,0 / 171,15 → éditeur 171,3 |
| `a_editeur` | 171,3 → 191,6 | « Joindre des données » 172,9 / 173,05 ; « Sample Database » 173,6 (étape en plus) ; « Products » 174,0 / 174,2 → jointure auto `Orders Product ID = Products ID` 174,6 ; survol « Colonne personnalisée » (icône sous la jointure, infobulle) 176,5 → 177,9 ; « Ajoutez des filtres pour affiner votre réponse » 178,25 / 178,35 ; « Created At » 179,0 / 179,35 ; « 3 derniers mois » 179,8 / 180,35 → pastille 180,5 ; « Choisissez une fonction ou une métrique » 181,7 / 181,85 ; « Somme de ... » 182,55 / 182,85 ; « Total » 184,15 / 184,3 ; « Choisissez une colonne pour regrouper par » 185,1 / 185,45 ; frappe « c » 185,85, « a » 186,1 ; « Category » (PRODUCTS) 186,85 / 186,95 → « Products → Category » 187,0 ; main sur « Colonne personnalisée » (rangée du bas) 187,4 → 189,8 |
| `a_resultat` | 191,6 → 207,93 | « Visualiser » 191,6 / 191,85 → barres 192,1 ; main près de « Visualisation » (bas gauche) 192,7 ; bascule « Basculer vers les données » 196,05 / 196,3 → tableau 196,6 ; « Sauvegarder » 200,7 / 200,85 → « Enregistrer une nouvelle question » 201,1 ; « Où souhaitez-vous enregistrer ceci ? » 202,1 / 202,3 → « Sélectionner une collection ou un tableau de bord » 202,6 ; « Mon super tableau de bord » 203,5 / 203,8 ; « Sélectionner ce tableau de bord » 204,85 / 205,05 ; « Sauvegarder » 205,6 / 205,95 → tableau de bord en édition 207,1 ; main (1150, 600) 207,5 ; fin 207,93 |

## Libellés FR réellement affichés (pour le traducteur)
- Accueil : salut aléatoire (« Salut, Abed », « Salutations, Abed », « Ça va, Abed ? »…) ; « Voici quelques éléments populaires » :
  Mon super tableau de bord, Abonnements actifs par mois, Accounts, Invoices / Analytic Events, Astuces Metabase (ordre variable).
- Barre latérale : Accueil ; BIEN DÉMARRER : « Ajoutez vos données », « Comment utiliser Metabase », « Examples » ; COLLECTIONS :
  « Nos analyses », « Votre collection personnelle », « Collection de l'entreprise », « Collections personnelles des autres… » ;
  DONNÉES : « Bases de données », « Modèles », « Métriques » ; « Corbeille ». (Original : COLLECTIONS + BROWSE.)
- « Bases de données » : tuiles « Sample Database », « Ajouter une base de données » ; puis fil « BASES DE DONNÉES › SAMPLE DATABASE »,
  tables Accounts, Analytic Events, Feedback, Invoices, Orders, People, Products, Reviews. Titre de table « Sample Database / Analytic Events ».
- Menu « Paramètres » (grille) : Appli principale, **Admin**, Studio de données, Monitor, Embedding hub, Aide, Se déconnecter.
- Admin : « Admin Metabase », onglets Paramètres, Bases de données, IA, **Métadonnées des tables**, Personnes, Autorisations,
  Performances, Aide. Page : « Rechercher des tables », « Commencez par sélectionner des données à modéliser » ; table « Accounts »,
  « Champs », « Tri », « Options de synchronisation » ; panneau « Paramètres du champ », « Nom du champ » PLAN, « Type de données »
  CHARACTER VARYING, **« Type sémantique »** (« Ce que représentent ces données ») : « Aucun type sémantique » → section « Commun » :
  **« Catégorie »**, Description, Titre ; « Visibilité » Partout. Toast « Type sémantique de Plan mis à jour » (+ « Annuler »).
- Fenêtre **« Ajouter des données »** : onglets « Base de données » (MySQL, PostgreSQL, SQL Server, Amazon Redshift, BigQuery,
  Snowflake, « Afficher plus », « Gérer les bases de données ») et **« CSV »** : « Importer des fichiers CSV », « Pour travailler
  avec des CSV, activez les imports de fichiers dans votre base de données. », bouton « Activer les uploads ».
- Collection « Examples » (contenu d'exemple en anglais) : « Orders + People », « E-commerce Insights », liste (Aerodynamic Copper Knife trend…).
- Menu « Nouveau » : Exploration IA, **Question**, **Requête SQL**, **Tableau de bord**, Document.
- Éditeur : « Choisissez vos données de départ », « Données », « Joindre des données », « sur », « Filtre »,
  « Ajoutez des filtres pour affiner votre réponse », « Résumer », « Choisissez une fonction ou une métrique », « par »,
  « Choisissez une colonne pour regrouper par », « Visualiser » ; infobulle « Colonne personnalisée ».
  Raccourcis de date : Aujourd'hui, Hier, Semaine précédente, 7 derniers jours, 30 derniers jours, Mois précédent,
  **3 derniers mois**, 12 derniers mois, Plage de dates fixe…, Plage de dates relative…, Exclure...
  Pastille : **« Created At est dans le/la 3 mois précédents »** (sic, traduction officielle). Fonctions : « Fonctions de base » :
  Nombre de lignes, **Somme de ...**, Moyenne de ..., … ; « Métriques » ; « Expression personnalisée ». Métrique « Somme de Total ».
  Regroupement « Products → Category ». Rangée du bas : Filtre, Résumer, Joindre des données, Trier, Limite de lignes, Colonne personnalisée.
- Résultat : titre **« Somme de Total par Products → Category »**, sous-titre « Sample Database / Orders + Products », axe « Somme de Total »,
  barres Doohickey 13 789,79 · Gadget 16 349,64 · Gizmo 12 656,37 · Widget 15 875,67 (affichés « 13,789.79 »…), « Affichage de 4 lignes ».
  Bas : « Visualisation », bascule tableau / graphique.
- Enregistrement : « Enregistrer une nouvelle question », « Nom », « Description » (« C'est optionnel mais tellement utile »),
  « Où souhaitez-vous enregistrer ceci ? » (valeur proposée : **Examples**), « Annuler », « Sauvegarder ».
  « Sélectionner une collection ou un tableau de bord » : Éléments récents, Nos analyses, Collection personnelle de Abed K.,
  Toutes les collections personnelles | Collection de l'entreprise, Examples, **Mon super tableau de bord** | E-commerce Insights ;
  « Nouvelle collection », « Nouveau tableau de bord », « Sélectionner cette collection » → **« Sélectionner ce tableau de bord »**.
- Tableau de bord : bandeau « Vous êtes en train d'éditer ce tableau de bord. » (« Annuler », « Sauvegarder »), « Onglet 1 ».

## Écarts de version (original → 0.65.6.1 FR) : ce que la voix doit dire autrement
1. **Bases de données** : une seule base (« Sample Database ») + tuile « Ajouter une base de données » ; pas de « Metabase Cloud Storage ».
   La barre latérale appelle la section « DONNÉES » (et non « Browse »).
2. **Métadonnées** : pas de sélecteur de base (arborescence déjà dépliée sur la seule base : survol de « Sample Database » sans clic) ;
   on clique la carte du champ Plan (pas de défilement), le type sémantique se règle dans le panneau de droite ; ordre et noms des
   sections de la liste différents (« Commun » > « Catégorie »). Pas de bouton « Exit admin » : menu de l'appli → « Appli principale ».
3. **Ajouter des données** : pas de menu « Upload CSV / Connect Google Sheets » (Google Sheets = Metabase Cloud) : fenêtre
   « Ajouter des données » ouverte depuis « Ajoutez vos données », onglet CSV (imports non activés sur cette instance, base d'exemple
   SQLite). La voix : « importer un CSV ou connecter une base de données » (ne pas citer Google Sheets comme visible).
4. **Accueil** : « Voici quelques éléments populaires » au lieu de « Pick up where you left off » ; salut aléatoire.
5. **Nouveau → Question** : pas de fenêtre « Pick your starting data » avec Récents ; petite liste dans l'éditeur → « Sample Database »
   → « Orders » (étape en plus, faite vite). Idem pour la jointure (« Sample Database » → « Products »). Le menu « Nouveau » a 5 entrées
   (Exploration IA, Question, Requête SQL, Tableau de bord, Document).
6. **Filtre** : même raccourci « 3 derniers mois » ; données décalées (+3 ans, août-oct. 2026) : 4 catégories, sommes ≈ 12,7 k-16,3 k
   (original ≈ 27 k-39,6 k). Pastille « Created At est dans le/la 3 mois précédents » (traduction officielle, non corrigée).
7. **Enregistrement** : emplacement proposé « Examples » (dernière collection ouverte ; original : My awesome dashboard). La fenêtre
   s'ouvre sur « Nos analyses › Examples » (navigation) et non sur l'onglet « Recents » ; « Mon super tableau de bord » y est visible
   dans la colonne « Nos analyses ». Nom auto : « Orders + Products, Somme de Total, Regroupé par Products → Category, Filtré par
   Created At est dans le/la 3 mois précédents ».
8. **Tableau de bord** : 0.65 fait défiler jusqu'à la nouvelle carte (les 2 cartes du haut sont coupées en haut), carte au 3ᵉ rang à gauche.
9. Toast « Type sémantique de Plan mis à jour » resté ≈ 5 s en 0.65 : masqué au retour à l'accueil (108,7), l'original l'a retiré à 108,8.

## État de l'écran à 207,93 s (fin de la partie A) et objet créé
- Écran : **« Mon super tableau de bord » en mode édition** (bandeau bleu « Vous êtes en train d'éditer ce tableau de bord. »,
  Annuler / Sauvegarder ; « Onglet 1 »), défilé vers la nouvelle carte ; curseur flèche (1150, 600) sur la grille vide à droite.
  Cartes : « Abonnements actifs par mois » (courbe, haut gauche, coupée), « Nombre d'événements » (barres, haut droite, coupée),
  nouvelle carte en barres vertes en bas à gauche (px CSS 32-797 × 449-821), titre tronqué « Orders + Products, Somme de Total,
  Regroupé par Products → Category, Filtré par Created At est dans le/la 3 mois p… ».
- **La question EST enregistrée** (comme l'original) : question de tableau de bord (`dashboard_id` = « Mon super tableau de bord »,
  `collection_id` null = Nos analyses), `display: bar`, nom exact :
  **« Orders + Products, Somme de Total, Regroupé par Products → Category, Filtré par Created At est dans le/la 3 mois précédents »**.
  Le dashcard est déjà écrit côté serveur (rang 6, col 0, 12×6) bien que l'écran reste en édition (le tableau de bord n'est pas
  « Sauvegardé »). Requête : Orders (table 2) ⨝ Products (`Orders.PRODUCT_ID = Products.ID`, alias « Products »), filtre
  `time-interval CREATED_AT -3 month`, agrégat `sum TOTAL`, regroupement `Products.CATEGORY`. Titre affiché sur la page de la question
  avant enregistrement : « Somme de Total par Products → Category ». `--reset` la supprime (créateur metabot) et remet le tableau de
  bord à ses 2 cartes : la partie B doit la recréer dans son amorce si elle en a besoin (ou partir d'une question ad hoc équivalente).

## Positions (px CSS, viewport 1600×827) des éléments agrandis par les zooms de l'original
Formule du point fixe pour un centre de vue c : `P = (f·c − S) / (f − 1)`, S = (800, 413,5).
- **Zoom 81,55-86,8 (×1,229)** : tuiles « Sample Database » ≈ 450-781 × 168-303 et « Ajouter une base de données » ≈ 797-1127 × 168-303 ;
  tables (84,35) : grille 450-1474 × 238-462. Vue conseillée : centre (950, 336) ≈ point fixe (1600, 0) (vue 298-1600 × 0-673).
  Ne pas utiliser `"auto"` (le curseur est sur la barre latérale à 81,4).
- **Zoom 104,05-108,3 (×1,229, panoramique vers la droite 105,2-106,3)** : carte « Plan » 442-949 × 588-657 ; champ « Type sémantique »
  1023-1550 × 555-595 ; liste ouverte (zone visible) 1023-1550 × 603-821. Un seul cadrage suffit : point fixe (1600, 827), vue 298-1600 × 154-827.
- **Zoom 112,05 → 114,5 (×1,968 coin haut gauche dans l'original)** : « Ajoutez vos données » 28-299 × 138-171 ; fenêtre
  « Ajouter des données » 447-1153 × 174-654 (onglet CSV ≈ 464-655 × 297-337). Le ×1,968 ne la contient pas : conseillé ×1,4 centre
  (590, 400) ≈ point fixe (65, 366) (vue 18-1161 × 104-695).
- **Zoom 160,55-170,1 (×1,981, coin haut droit)** : « + Nouveau » 1399-1504 × 10-42 ; menu 1320-1504 × 50-252 : point fixe (1600, 0) comme l'original.
- **Zoom 174,95-181,8 (×1,579, éditeur)** : libellés d'étapes Données y 152, Joindre des données y 278, Filtre y 444, Résumer y 570
  (largeur 32-1232) ; listes ouvertes à gauche (x 30-430). Conseillé : point fixe (0, 377) (vue 0-1013 × 138-662).
- **Zoom 187,05-190,95 (×1,577, rangée du bas)** : libellés Filtre 61-95 × 728-745 … Colonne personnalisée 692-834 × 728-745 ;
  « Visualiser » 32-252 × 789-829 (2 px sous le bas du viewport). Conseillé : point fixe (0, 827).

## Prises de contrôle (`--record`, Xvfb :91)
Mise en place 30 à 41 s, puis `RETARD` de 0,4 à 2,6 s (pages de l'admin, fenêtre « Ajouter des données », chargement du tableau de bord),
tous suivis d'un `anchor` : rattrapés au montage. `anchors.json` monotone (198 ancres). Images vérifiées à 30 instants
(`scen_A/rec_m1*.jpg`, `rec_m2*.jpg`, puis `rec2_*.jpg` pour la 2e prise) : écrans conformes, aucune bulle d'URL (2e prise), toast masqué, pas d'infobulle parasite hormis « Ctrl+clic pour ouvrir dans
un nouvel onglet » sur la pastille Products à 180,5 (l'original montre la même, « click to open in new tab »).

## Points fragiles
- Liste des types sémantiques : la position de « Catégorie » dépend du défilement (boucle de molette jusqu'à ce qu'elle soit dans la
  zone visible 603-821 ; en prise, ≈ 8 crans en 0,4 s).
- Accueil : ordre des « éléments populaires » calculé par Metabase (vues de tous les comptes) ; salut aléatoire.
- Les tuiles et liens de la barre latérale perdent leur `href` pendant l'approche (pas de bulle d'URL), remis 0,03 s avant le clic.
