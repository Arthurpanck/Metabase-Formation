# Partie A (0 → 101,5 s) — « How to use models in Metabase » (056), Metabase 0.65.6.2 FR

`scenes.js` : 7 scènes préfixées `a_`. Contrôle de fin : `--reset` + compte neuf → `TERMINÉ` deux fois de suite
(`dbg_04`/`dbg_05`, puis `dbg_06`/`dbg_07` après les derniers réglages), `anchors.debug.json` monotone (120 ancres).
Prise réelle d'essai (headed, Xvfb `:91` 2400×1600, port 3001, avant les deux derniers réglages de minutage) : `TERMINÉ`,
retards ≤ 0,9 s ; images comparées à
l'original aux mêmes instants (planches dans le scratchpad, non versionnées).

Instants relevés par extraction exacte (`ffmpeg -ss T`, image par image ; les planches `fps=1` sont décalées jusqu'à
0,5 s) et à 4-8 i/s autour des clics.

## Scènes
| scène | original | ce qui est rejoué |
|---|---|---|
| `a_accueil` | 0-5,25 | mise en place (voir §Données), accueil ; curseur garé hors de la fenêtre (au-dessus), il entre par le haut à 5,25 comme l'original |
| `a_modeles` | 5,25-21,1 | survol 6,1 / clic 6,45 « Modèles » (barre latérale) ; page « Modèles » à 6,8 ; survol des lignes 1, 3, 6 (10,5 / 11,0 / 11,5), repos sous le tableau 12,0-15,0 ; « Bases de données » survol 16,0 / clic 16,6 ; carte « Sample Database » 17,5 / clic 17,85 (tables à 18,25) ; survols Accounts 18,5, Analytic Events 19,75, Feedback 20,5 ; clic Feedback 21,1 |
| `a_feedback` | 21,1-30,33 | table Feedback (barre latérale refermée par `[` : l'original montre la table seule) ; 25,75 arrivée sur l'Account ID **16** de la ligne 3 (Dayne, comme l'original : la ligne 1 vaut 11), clic 26,15 → menu ; 26,75 « Voir les Feedback de ce Account », 27,0 « Afficher les détails », clic 27,2 → panneau « Dayne » 16 (27,75) jusqu'à 30,33 |
| `a_rapport` | 30,33-64,22 | coupe sur « Rapport d'enquête » ; infobulles Basic 35,5-36,25 et Business 36,6-37,25 ; carte « 52 » 40,0-41,0 (chiffre bleu au survol, comme l'original) ; légende « Mentionne la couleur » 43,25 → barre « Forte valeur » 43,55-44,4 ; repos à gauche de « Répartition des notes par offre » ; légende 55,5 → barre « Forte valeur » 55,75-59,5 (léger mouvement 57,6) ; repos ; 62,7-63,7 le curseur monte en haut de la fenêtre (à la place du sélecteur d'onglets du navigateur 63,0-64,2) |
| `a_tables` | 64,22-79,42 | coupe sur Sample Database, barre latérale fermée (autre onglet dans l'original), curseur en haut à gauche ; va-et-vient sans clic : Accounts 68,5, Feedback 69,6, Invoices 71,0-72,5, à gauche des cartes 73,5-74,5, Accounts 75,0, Feedback 75,6, Invoices 77,0-78,6, à gauche 79,3 |
| `a_retour` | 79,42-93,0 | coupes tableau de bord 79,42 / Sample Database 82,42 / tableau de bord 87,73 (1ʳᵉ image de chaque plan vérifiée sur la grille 30 i/s) ; titre « Répartition des notes par offre » survol 92,0, clic 92,25 (vrai geste souris, `clicSouris`) → question à 93,0 |
| `a_carnet` | 93,0-101,5 | « Éditeur » survol 93,5 / clic 94,05 → carnet (94,3) ; survol de la pastille « Résultats de l'enquête » (le modèle) 95,25-100,5 avec petits mouvements ; dernière ancre 100,5 (la partie B coupe à 101,5) |

## Adaptations 0.65 et écarts (avec instants)
- 0-6 : accueil 0.65 (« Voici quelques tables populaires », salutation aléatoire) au lieu des tuiles « x-ray » ; barre latérale 0.65 (Bien démarrer / Collections / Données : « Bases de données », « Modèles », « Métriques »).
- 6,8-16 : page « Modèles » 0.65 : grand bandeau « Créez des modèles pour nettoyer et combiner des tables… », tri par collection puis nom ; « Orders + People » (l'original : « Orders with People »).
- 16,8 : page « Bases de données » : carte « Ajouter une base de données » à côté de « Sample Database ».
- 18,25-21 : survols des cartes **hors du titre** : sur le titre, la 0.65 affiche une infobulle du nom (absente de l'original) ; la carte survolée passe en bleu avec les icônes éclair / livre, comme l'original.
- 26,15 : clic sur une clé étrangère en 0.65 = **menu** (« Voir les Feedback de ce Account », « Afficher les détails », « Copier la valeur »), comme l'original. 27,2 : « Afficher les détails » ouvre un **panneau latéral** (pas une fenêtre) sur la table Accounts filtrée ; pastille de filtre **« ID is 16 » en anglais** (chaîne non traduite par Metabase 0.65.6.2, absente de `_metabaseUserLocalization`) ; booléens affichés 0 / 1 (SQLite) au lieu de false ; « Dayne est connecté à : » (46 Analytic Events…) sous le bas du panneau, non montré.
- 30,33-92 : tableau de bord sans la ligne « Edited 2 hours ago by you » : la 0.65 n'affiche « Modifié il y a … » que ~4 s à chaque chargement puis l'efface en redescendant le titre → chaque coupe attend l'état stable (`attendreEntete`, hors tempo). Chiffres : 69 / 98 « réponses mentionnent la couleur / l'odeur » (original 64 / 82 : `contains` = `LIKE` insensible à la casse en SQLite) ; jauge sans graduations 0 / 2 / 3.5 / 5 ; titre d'axe tronqué « Moyenne de Feedback - Account → Rat… » (français plus long). Infobulle « Forte valeur » : Mentionne la couleur 8 (12,90 %), Ne mentionne pas 54, Total 62 (original : true 7 / false 55 / 62).
- 47,5-54 : le curseur de l'original disparaît ; ici il reste visible, immobile au même endroit.
- 63,0-64,2 : sélecteur d'onglets du navigateur (hors Metabase) → le curseur monte vers le haut de la fenêtre.
- 64,22-87,73 : l'original change d'onglet ; ici des coupes `goto` (Sample Database barre latérale fermée, comme l'onglet de l'original).
- 93,0 : la question montre les couleurs de la carte du tableau de bord (l'original : autres couleurs dans la question) ; en-tête « Modifié il y a … par Metabot Demo ».
- 95,25-100,5 : au survol de la pastille du modèle, la 0.65 affiche l'infobulle « Ctrl+clic pour ouvrir dans un nouvel onglet » (absente de l'original). Ne pas la citer.

## Libellés FR réellement affichés (pour la voix)
- Barre latérale : « Accueil », section « Données » : « Bases de données », « Modèles » (et « Métriques »).
- Page « Modèles » ; colonnes « Nom », « Collection », « Description » ; « Un modèle » ; « Nos analyses », « Examples ».
- Page « Bases de données » → « Sample Database » ; tables Accounts, Analytic Events, Feedback, Invoices, Orders, People, Products, Reviews (noms anglais de la base d'exemple).
- Table « Sample Database / Feedback » : ID, Account ID, Email, Date Received, Rating, Rating Mapped, Body ; « Affichage de 642 lignes » ; boutons « Filtre », « Résumer », « Éditeur ».
- Menu de la clé étrangère : « Voir les Feedback de ce Account », « Afficher les détails » ; panneau « Dayne » (16), Plan Basic, Seats 1.
- Tableau de bord « Rapport d'enquête » (fil d'Ariane « Collection personnelle de Metabot Demo ») : « Note moyenne » (3.36), « 52 jours d'activité en moyenne », « Répartition des notes par offre » (Basic / Business / Premium ; Great, Good, Average, Below Average, Poor ; axe « Accounts → Plan », « Nombre »), « Note selon la valeur du compte » (Forte valeur 3.44 / Standard 3.36, axe « Compte à forte valeur »), « Mention de la couleur » (« Mentionne la couleur » / « Ne mentionne pas la couleur »), « 69 réponses mentionnent la couleur », « 98 réponses mentionnent l'odeur », « Réponses à l'enquête par mois ».
- Question « Répartition des notes par offre » (« Collection personnelle de Metabot Demo / Résultats de l'enquête ») ; carnet : « Données » → pastille « Résultats de l'enquête » ; « Résumer » : « Nombre » par « Accounts → Plan », « Feedback - Account → Rating Mapped » ; « Visualiser ».
- Données de la base d'exemple : années 2020-2021 visibles (novembre 20, 2020…), identiques à l'original.

## Données : correctifs à intégrer dans `preparer_donnees.py`
Appliqués pour l'instant par l'API dans `a_accueil` (`correctifsDonnees()`, idempotent, avec la session du compte neuf,
qui est administrateur). Une fois intégrés, cette fonction peut rester (sans effet) ou être retirée.

1. **« Répartition des notes par offre » rend mal** (lignes = Rating Mapped, séries = Plan) : les colonnes du résultat
   s'appellent `PLAN` / `RATING_MAPPED`, pas `Accounts__PLAN`. Ordre et couleurs des séries de l'original :
   ```python
   NOTES = [('Great', '#689636'), ('Good', '#98D9D9'), ('Average', '#85BBEA'), ('Below Average', '#C7B4D8'), ('Poor', '#A48FC4')]
   carte('repartition', 'row', sur_modele(mid, [['count']], [mf(f'{AC}__PLAN'), mf(f'{FB}__RATING_MAPPED')]),
         {'stackable.stack_type': 'normalized', 'graph.dimensions': ['PLAN', 'RATING_MAPPED'], 'graph.metrics': ['count'],
          'series_settings': {k: {'color': c} for k, c in NOTES},
          'graph.series_order': [{'key': k, 'name': k, 'color': c, 'enabled': True} for k, c in NOTES],
          'graph.series_order_dimension': 'RATING_MAPPED'})
   ```
2. **« Mention de la couleur » : légende « 0 / 1 »** (le booléen du modèle vaut 1 / 0 en SQLite) et couleurs bleu / vert :
   ```python
   oui, non = N['series_mention']['true'], N['series_mention']['false']
   ss = {**{k: {'title': oui, 'color': '#69C8C8'} for k in ('1', 'true')}, **{k: {'title': non, 'color': '#F7C1C7'} for k in ('0', 'false')}}
   carte('mention', 'row', sur_modele(mid, [['count']], [mf(N['valeur_elevee']), mf(N['couleur'], 'type/Boolean')]),
         {'stackable.stack_type': 'normalized', 'graph.dimensions': [N['valeur_elevee'], N['couleur']], 'graph.metrics': ['count'],
          'series_settings': ss,
          'graph.series_order': [{'key': '1', 'name': oui, 'color': '#69C8C8', 'enabled': True},
                                 {'key': '0', 'name': non, 'color': '#F7C1C7', 'enabled': True}],
          'graph.series_order_dimension': N['couleur']})
   ```
3. **Disposition** : titres « réponses mentionnent la couleur / l'odeur » tronqués « … » à 5 colonnes (une seule ligne en 0.65) :
   ```python
   ('mention', 9, 7, 9, 6), ('mention_couleur', 18, 7, 6, 3), ('mention_odeur', 18, 10, 6, 3),   # au lieu de 10 / 19,5
   ```
4. **Seuil du modèle préexistant** : avec 2000, « Forte valeur » = 16 réponses, 0 % de mention de couleur (pas de barre
   turquoise à survoler à 43,5 et 55,75), « Note selon la valeur du compte » 3.25 / 3.37. **Avec 1000** on retrouve
   exactement les chiffres de l'original : 3.44 / 3.36, 62 réponses « Forte valeur », compte 87 à 1 492,7 classé « High
   Value » (page du modèle de l'original à 173 s). L'original affiche pourtant `> 2000` dans l'éditeur (124 s) : à
   l'orchestrateur de choisir pour le **nouveau** modèle de la partie B ; pour le modèle préexistant (tableau de bord) :
   ```python
   def requete_modele(seuil=2000): ...  ['>', avg, seuil] ...
   ids['modele_ancien'] = creer_modele(N['modele'], PERSO, seuil=1000)   # creer_modele(nom, coll, seuil=2000) -> requete_modele(seuil)
   ```
5. **Account ID affiché en e-mail** (remappage « Account ID → Accounts.Email » de la base d'exemple 0.65) ; l'original montre
   les nombres (11, 14, 16…, et 11, 14… dans la page du modèle à 173 s). À chaque `--reset` (la base d'exemple peut être recréée) :
   ```python
   for f in ('FEEDBACK.ACCOUNT_ID', 'INVOICES.ACCOUNT_ID'):
       try: api('DELETE', f"/field/{F[f.split('.')[0]][f.split('.')[1]]}/dimension")
       except Exception as e: print('remappage', f, e)
   ```
   (204 même s'il n'y a plus de remappage.)

## Points fragiles pour la prise réelle
- **Xvfb** : viewport 1432×802 à dpr 1,676 + barre de 87 px → 1 490 px de haut : `Xvfb … 2400x1488` est trop bas, prendre `2400x1600` (testé).
- Liens sans `href` (`nettoyer`) : les `<a>` ne sont plus des `link` pour Playwright → sélecteurs `listitem` (« Parcourir les modèles », « Parcourir les bases de données », « Accueil »), titres `heading` level 2 (`.first()` : l'infobulle du titre en est une copie), cartes `[data-testid=browse-card]`. `clicLien` remet les `href` juste avant le clic et les retire juste après : une bulle d'URL de Chrome peut apparaître ~0,2 s au clic (vue à 17,85 ; l'original en montre aussi).
- Barre latérale refermée par `[` (`fermerBarre`, seulement si « Accueil » est visible) après l'ouverture de la table (21,5) et à chaque coupe Sample Database.
- Coupes vers le tableau de bord : attente du rendu (8 cartes, barres, 3 chiffres) puis de la disparition de « Modifié il y a … » (~4 s, hors tempo ; `recaler` dans `coupe()`).
- Positions des barres relevées au repos, juste après chaque coupe (`positions()`), avant tout survol.
- Curseur garé hors de la fenêtre (y = −25) jusqu'à 5,25 : vérifier sur `raw.mkv` qu'il n'apparaît pas avant.
- Le titre de carte (92,25) navigue par un vrai geste souris ; repli `goto` si l'URL ne change pas en 4 s.
- Fusion : `a_accueil` doit rester en tête (mise en place + `corrigerTraduction` + `anchor(0)`). La dernière ancre est 100,5 ; la partie B commence par sa coupe à 101,5.
