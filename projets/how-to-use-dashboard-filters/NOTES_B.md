# Partie B — 65,6 → 156,8 s (« How to use dashboard filters », Metabase 0.65.6 FR, instance mb2 :3002)

Scénario : `scenes_b.js`. Départ : `b_amorce` (supprimée à la fusion) ne fait que constater qu'un AUTRE tableau de bord est
affiché (test isolé : `config.start = /dashboard/1`, l'exemple, comme la fin de A), puis `M.recaler(65.4)` / `anchor(65.4)`.
La 1re scène minutée `b_presentation` fait elle-même la coupe : `anchor(65.566)` → `goto /dashboard/<ids.dash>` → curseur posé
sur la nouvelle page → cartes chargées → attente de la disparition de la ligne « Modifié il y a… » → `M.recaler(65.6)` →
`anchor(65.6)` (la coupe tient dans une image, vérifié sur la prise réelle : 65,567 = ancienne page, 65,600 = nouvelle).
Contrôle : `--reset` + compte neuf + `--debug --explore` → **TERMINÉ deux fois de suite** (`d4`, `d5`, version finale) ;
essai chronométré réel sur l'écran :92 → **`essai3.mkv` TERMINÉ** (images vérifiées, `travail/…/scen_b/r3/`, `pl/r3_0.jpg`).
Dossier de travail : `travail/how-to-use-dashboard-filters/scen_b/` (copie du projet : `projet/`, état de fin : `ETAT_FIN_B.json`).

## À faire à la fusion (chef d'orchestre)
- **`config.json > montage.ecart_ancres_min: 0.02`** (absent du config du projet) : sinon la paire `anchor(65.566)` / `anchor(65.6)`
  est fusionnée et le chargement du tableau de bord (≈ 5 s réelles) s'étire à l'image. Ma copie `scen_b/projet/config.json` l'a.
- La **dernière ancre de la partie A doit être < 65,546** (65,566 − 0,02) : une ancre de A à 65,6 casserait la coupe (tri par
  instant visé dans composer.py).
- `scenes.js` : `const b = B(M); delete b.b_amorce;` comme `creating-bar-charts`.
- Disposition / `preparer_donnees.py` : **non modifiés**. Suggestions (non faites, pour ne pas gêner A et C en cours) : ordre des
  colonnes de « Commandes + Produits » comme l'original (ID, Created At, Products → Title, Products → Category, Quantity…) par
  `table.columns` dans les `visualization_settings` du dashcard ; légende de l'anneau dans l'ordre alphabétique (l'original :
  Doohickey, Gadget, Gizmo, Widget ; ici tri par valeur : Widget, Gadget, Gizmo, Doohickey).

## Scènes et instants (t = vidéo d'origine, relevés à 4 i/s ; t = arrivée du curseur ; xy = px CSS 1440 × 836)
| Scène | Plage | Gestes |
|---|---|---|
| `b_presentation` | 65,6 → 79,25 | coupe (65,566 / 65,6) ; curseur en haut à droite de la carte anneau (495, 168) jusqu'à 71,6 (« ··· » de la carte affiché, comme l'original) ; 72,5 crayon « Modifier le tableau de bord » (infobulle jusqu'à 73,1) ; 73,5 repos dans la barre du haut (948, 24) jusqu'à 78,0 ; 78,75 crayon (zoom ×2 de l'original 77,1-88,9) ; **clic 79,1** (à x = 991, entre « + » et « T » de la barre d'édition qui apparaît : pas d'infobulle) ; `anchor(79.25)` mode édition. |
| `b_type_filtre` | 79,25 → 88,5 | 80,2 entonnoir « Ajouter un filtre ou un paramètre » (infobulle) ; **clic 80,4** ; `anchor(80.55)` menu ; survols 81,25 « Regroupement temporel », 81,5 « Emplacement », 81,75 « Texte ou catégorie » (jusqu'à 84,5), 85,0 « Emplacement », 85,25 « Sélecteur de date », 85,5 « Emplacement », 86,0 « Nombre », 86,25 « Texte ou catégorie » (même va-et-vient que l'original : Location, ID, Text / ID, Time, ID, Number, Text) ; **clic 88,3** ; `anchor(88.5)` panneau « Paramètres du filtre ». |
| `b_libelle` | 88,5 → 92,6 | 89,0 près de « Type de filtre ou de paramètre » ; 90,4 champ « Libellé » ; **clic 90,9**, Ctrl+A (« Texte » surligné à 91,0, comme l'original) ; frappe « **Catégorie** » de 91,4 à 92,3 (95 ms/lettre) ; la pastille du haut reste « Texte » jusqu'au clic suivant (comme l'original). |
| `b_carte_anneau` | 92,6 → 102,35 | survols : 93,1 panneau, 93,8 (928, 282), 94,5-95,9 autour du « Sélectionner… » de l'anneau, 96,6-97,9 celui de « Nombre de commandes » (coupé par le bas de la carte), 98,6 ; 99,5 chevron du « Sélectionner… » de l'anneau ; **clic 99,85** ; `anchor(100.0)` liste ; 100,3 Ean, 100,6 Title, 100,85 Category ; **clic 101,1** (PRODUCT > Category) → pastille « Product.Category » + notification « Connecter automatiquement… ? » (`anchor(101.25)`) ; 101,5 survol de la notification (l'original y va aussi) ; 102,0 « Connexion automatique » ; **clic 102,2** → pastilles sur la courbe et le nombre, notification « Le filtre a été connecté automatiquement… [Annuler] » ; `anchor(102.35)`. |
| `b_auto_connexion` | 102,35 → 116,3 | 102,6-104,0 le curseur remonte au-dessus de la notification (336, 722) → (464, 674), repos jusqu'à 115 (zooms ×2 de l'original 104,3-107,8 sur les pastilles et 107,9-111,1 sur la notification) ; la notification disparaît seule vers **110,4** (original ≈ 110,75) ; 115,3 (505, 690) ; molette 115,5-116,0 (4 × 55 px, défilement max ≈ 169 px, comme l'original) ; 116,25 chevron du « Sélectionner… » de « Commandes + Produits ». |
| `b_carte_table` | 116,3 → 124,6 | curseur sur le chevron jusqu'à 118,4 ; **clic 118,6** ; `anchor(118.75)` liste (s'ouvre vers le haut, comme l'original) ; 119,25 Source, 119,5 Address, 119,75 Vendor, 119,95 Category ; **clic 120,1** → « Products.Category » (jointure explicite) ; `anchor(120.25)` ; 120,5 → 121,5 descente en diagonale vers « Terminé » (122,0, caché par la bulle face cam, comme l'original) ; **clic 124,45** ; `anchor(124.6)` panneau fermé (tableau toujours défilé, comme l'original). |
| `b_filtrer` | 124,6 → 129,25 | 125,0 bord droit (1400, 482), 125,25 (1392, 152), 125,5 « Sauvegarder » ; **clic 125,7** (x = 1348 : après la bascule le curseur tombe entre « Nouveau » et le bouton Metabot, pas d'infobulle Metabot) ; `anchor(125.9)`, `anchor(126.25)` cartes rechargées ; 126,5 pastille « Catégorie » ; **clic 126,6** ; `anchor(126.75)` liste de valeurs ; 127,5 pastille ; 128,0 Doohickey ; **clic 128,2** ; 128,65 « Ajouter un filtre » ; **clic 128,8** ; `anchor(129.25)` anneau 3,976 Doohickey. |
| `b_anneau_doohickey` | 129,25 → 146,5 | 129,5 sur l'anneau (462, 425) : centre « 3,976 Doohickey » + infobulle « Product → Category / Doohickey 3,976 100 % » ; 130,6 repos en bas à droite de la carte « Nombre de commandes » (571, 515) jusqu'à 146,5 (« ··· » de la carte affiché ; l'original masque son curseur de 132,8 à 145,5, ici il reste visible). |
| `b_deconnecter` | 146,5 → 153,75 | 146,75 crayon (infobulle) ; **clic 147,3** (x = 991) ; `anchor(147.5)` mode édition **en haut** (voir écart 6) ; 148,0 (640, 120) ; 148,6 pastille « Catégorie » ; **clic 149,1** → panneau + pastilles des cartes ; `anchor(149.25)` ; 149,5 (329, 205), 150,0 (306, 330), 150,75 × de « Product.Category » de l'anneau ; **clic 151,1** → « Sélectionner… » ; `anchor(151.25)` ; 151,75 (576, 491) ; 152,1 « Terminé » ; **clic 152,4** ; `anchor(152.55)` ; 152,75 bord droit (1420, 250) ; 153,25 « Sauvegarder » ; **clic 153,4** (x = 1348) ; `anchor(153.55)` ; `anchor(153.75)` anneau revenu à 18,760, nombre 3,976. |
| `b_doohickey_gadget` | 153,75 → 156,8 | 154,25 (1182, 92), 154,5 (838, 150), 155,0 pastille « Catégorie: Doohickey » ; **clic 155,15** ; `anchor(155.3)` ; 155,6 Gadget ; **clic 155,9** ; 156,15 « Mettre à jour le filtre » ; **clic 156,25** ; `anchor(156.45)` nombre 8,915 ; 156,75 (512, 456) ; `anchor(156.8)`. |

## ÉTAT EXACT DE FIN (156,8 s) — pour l'amorce de la partie C (aussi dans `travail/…/scen_b/ETAT_FIN_B.json`)
- Page : **`/dashboard/2?cat%25C3%25A9gorie=Doohickey&cat%25C3%25A9gorie=Gadget`** (URL exacte lue par `page.url()`), mode **lecture**,
  défilement en haut, **aucun panneau ni popover ouvert** (le popover du filtre s'est refermé sur « Mettre à jour le filtre »).
- Pastille du filtre (sous le titre) : **« Catégorie: 2 sélections × »** (icône T). Anneau : **18,760 Total**, 4 catégories
  (carte déconnectée) ; « Nombre de commandes » : **8,915** ; courbe et tableau filtrés (Doohickey + Gadget).
- `GET /api/dashboard/2` après la sauvegarde et le choix des valeurs (prise `essai3`, l'id est **aléatoire à chaque prise**) :
```json
"parameters": [{"name": "Catégorie", "type": "string/=", "sectionId": "string", "slug": "cat%C3%A9gorie", "id": "a0d8d417"}]
"parameter_mappings" par carte :
  40 (anneau)      : []
  41 (nombre)      : [{"parameter_id": "a0d8d417", "card_id": 41, "target": ["dimension", ["field", 18, {"base-type": "type/Text", "source-field": 14}], {"stage-number": 0}]}]
  42 (courbe)      : [{"parameter_id": "a0d8d417", "card_id": 42, "target": ["dimension", ["field", 18, {"base-type": "type/Text", "source-field": 14}], {"stage-number": 0}]}]
  43 (table)       : [{"parameter_id": "a0d8d417", "card_id": 43, "target": ["dimension", ["field", 18, {"base-type": "type/Text", "join-alias": "Products"}], {"stage-number": 0}]}]
"last_used_param_values" (utilisateur qui filme) : {"a0d8d417": ["Doohickey", "Gadget"]}
```
  Pas de `default`, pas de `values_query_type`, pas de `isMultiSelect` (valeurs par défaut de Metabase : liste déroulante,
  plusieurs valeurs). Le `slug` enregistré est littéralement `cat%C3%A9gorie` ; dans l'URL il est encodé une 2e fois.
  Disposition des cartes inchangée (`ids.json > disposition`, dashcards 104-107 dans cette prise).
- Valeurs conservées par l'**URL** et par les valeurs mémorisées **de l'utilisateur** (par compte : l'amorce de C, compte neuf,
  doit passer par l'URL).
- Curseur : **(512, 456)** px CSS (flèche), juste sous l'anneau, au-dessus de « 8,915 ». Original : il file ensuite vers la droite,
  (1320, 468) à 157,0 puis (1402, 471) à 157,5.
- Pour C : après un `PUT` par API puis `goto`, la ligne « Modifié il y a quelques secondes par … » apparaît sous le titre ≈ 4,8 s
  (absente de l'original) : attendre `[data-testid="revision-history-button"]` à opacité 0 avant l'ancre, et ne pas survoler le titre
  (le survol du titre la fait réapparaître ; le crayon et la barre du haut, non).

## Libellés FR exacts vus à l'écran (pour le traducteur)
Les nombres s'affichent au format anglais (« 18,760 », « 3,976 », « 8,915 ») : la voix dit « 18 760 ». Années de la courbe :
janvier 2026 … janvier 2029 (base décalée de +3 ans ; rien n'est daté dans cette partie).
- **17-19** (65,7-76,3) : titre **« Tableau de bord formidable »** (collection « Nos analyses ») ; cartes **« Nombre de commandes par catégorie »**
  (anneau, centre « 18,760 Total », légende Widget 27.0 %, Gadget 26.3 %, Gizmo 25.5 %, Doohickey 21.2 %), **« Nombre de commandes »**
  (18,760), **« Quantité commandée par mois »** (axe « Somme de Quantity », « Created At: Mois »), **« Commandes + Produits »** (ID,
  Created At, Quantity, Subtotal, Tax, Total, Discount ($), Products → Title, Products → Category). « like the one we just saw on the
  example dashboard » = le filtre « Catégorie » de l'« Aperçu e-commerce » (partie A).
- **20** (77,2-82,8) : infobulle du crayon **« Modifier le tableau de bord »** ; bandeau bleu **« Vous êtes en train d'éditer ce tableau de bord. »**
  [« Annuler »] [« Sauvegarder »] ; onglet « Onglet 1 » ; infobulle de l'entonnoir **« Ajouter un filtre ou un paramètre »** ; « Text or
  Category » = **« Texte ou catégorie »**.
- **21** (83,8-89,1) : menu « Ajouter un filtre ou un paramètre » : « Sélecteur de date » (Plage de dates, date spécifique…), « Regroupement
  temporel » (Jour, semaine, mois, année…), « Emplacement » (Pays, État, code postal…), « Texte ou catégorie » (Contient, est,
  commence par…), « Nombre » (Entre, supérieur à…), « Booléen » (Vrai, faux…), « ID » (Clé primaire, ID utilisateur…). « filter types »
  = types de filtre (le panneau dit « Type de filtre ou de paramètre »).
- **22** (90,5-91,6) : panneau, onglets **« Paramètres du filtre »** / « Filtres liés » ; **« Libellé »** [« Texte » → **« Catégorie »**] ;
  « Type de filtre ou de paramètre » [Texte ou catégorie] ; « Opérateur de filtre » [Est] ; « Comment les gens doivent-ils filtrer sur
  cette colonne ? » (Liste déroulante / Zone de recherche / Champ de saisie, « Modifier ») ; « Les gens peuvent choisir » (Plusieurs
  valeurs / Une seule valeur) ; « Valeur par défaut » ; en bas « Supprimer » et **« Terminé »**.
- **23-24** (92,6-101,4) : sur chaque carte **« Colonne à filtrer »** [**« Sélectionner... »**] ; liste : « Rechercher... », sections
  **PRODUCT** (Ean, Title, **Category**, Vendor), USER (Address, Email, Password, Name, Source), « Synthèses » (Product → Category) ;
  pastille **« Product.Category »** × (le × s'appelle « Déconnecter »).
- **25-26** (102,0-112,3) : notification **« Connecter automatiquement ce filtre à toutes les questions contenant « Product.Category » ? »**
  [**« Connexion automatique »**] ×, puis **« Le filtre a été connecté automatiquement à toutes les questions contenant « Product.Category ». »**
  [**« Annuler »**] × ; sous la pastille de la courbe : « Connecté automatiquement ». « undo this auto-wiring » = « Annuler » dans la
  notification. Attention : en 0.65 Metabase **propose** la connexion automatique (un clic), il ne la fait plus d'office.
- **27-28** (113,7-122,5) : carte « Commandes + Produits » : liste PRODUCTS / USER → pastille **« Products.Category »** (jointure explicite).
- **29** (123,9) : « Done » = **« Terminé »**.
- **30-31** (125,0-130,9) : « I save » = **« Sauvegarder »** ; filtre en lecture : pastille **« Catégorie »** ; liste « Recherche dans la liste »,
  « Tout sélectionner », Doohickey, Gadget, Gizmo, Widget, bouton **« Ajouter un filtre »** → **« Catégorie: Doohickey »** ; anneau
  « Doohickey 100 % », « 3,976 Total » ; nombre 3,976.
- **32-34** (132,6-145,7) : rien de nouveau (anneau à une seule catégorie).
- **35** (146,8-152,0) : « filter gear icon » : **pas d'engrenage en 0.65** → on clique la pastille « Catégorie » du mode édition (dire
  « je clique sur le filtre ») ; « remove the link from the card » = le × de « Product.Category » sur la carte de l'anneau, qui
  redevient « Sélectionner... ».
- **36** (153,0-157,6, finit dans la partie C) : 2e popover : Doohickey coché, + Gadget, bouton **« Mettre à jour le filtre »** → pastille
  **« Catégorie: 2 sélections »**, nombre **8,915**, anneau 18,760.

## Écarts avec l'original (version 0.65)
1. Menu des types : 7 entrées (« Sélecteur de date », « Regroupement temporel », « Emplacement », « Texte ou catégorie », « Nombre »,
   « Booléen », « ID ») au lieu de 5 ; « Texte ou catégorie » est 4e (l'original : 5e) ; survols transposés par position.
2. Connexion automatique : l'original connecte d'office (« This filter has been auto-connected… Undo auto-connection ») ; 0.65 demande
   « Connecter automatiquement… ? » → clic « Connexion automatique » à 102,2 (l'original survole la notification à 101,5 ; ses
   autres pastilles apparaissent à 101,25 au lieu de 102,25 ici). La notification de confirmation reste jusqu'à ≈ 110,4 (original 110,75).
3. Liste des colonnes : PRODUCT avant USER (l'original : USER puis PRODUCT, avec défilement de la liste) → survol Ean, Title, Category
   sans défilement. Section « Synthèses » en plus pour l'anneau.
4. La carte « Nombre de commandes » (2 rangées) coupe son « Sélectionner... » / sa pastille par le bas en mode connexion (l'original
   l'affiche en entier).
5. Pas d'engrenage sur la pastille du filtre en mode édition : clic sur la pastille « Catégorie » (149,1).
6. 0.65 rend au 2e mode édition le défilement de la 1re édition (≈ 169 px) : l'original repart du haut. Le scénario remet le conteneur
   `dashboard-parameters-and-cards` en haut à chaque image pendant 4 s autour du clic 147,3 (requestAnimationFrame, aucun saut visible
   sur la prise ; journal « défilement en entrant en édition : 0 »).
7. Widget du filtre : « Catégorie: Doohickey » / « Catégorie: 2 sélections » (l'original : libellé au-dessus, valeur dessous) ;
   popover avec « Tout sélectionner » ; boutons « Ajouter un filtre » / « Mettre à jour le filtre ».
8. Infobulle ECharts sur l'anneau (« Product → Category / Doohickey 3,976 100 % ») en plus du centre « 3,976 Doohickey ».
9. Ligne « Modifié il y a quelques secondes par … » sous le titre à l'ouverture : attendue (≈ 4,8 s) avant l'ancre de coupe.
10. Curseur visible pendant 132,8-145,5 (l'original le masque).
11. Clics « Sauvegarder » à x = 1348 et crayon à x = 991 (bord des boutons) : évitent les infobulles « Discuter avec Metabot » et
    « Ajouter un titre ou du texte » qui apparaîtraient sous le curseur après la bascule de la barre d'outils.
12. « Sélectionner… » survolés/cliqués sur le chevron : sur le texte, une infobulle « Sélectionner... » apparaît en prise réelle (dpr 1,5).

## Doutes
- 99,85 (clic « Sélectionner… » de l'anneau) : storyboard 99,95, liste déjà ouverte à 99,75 sur mes tuiles 4 i/s → 99,85.
- 153,4 (« Sauvegarder ») : storyboard 153,55, mais le mode lecture est déjà affiché à 153,5 sur l'original → 153,4.
- 128,2 (Doohickey) : storyboard 128,3, case cochée dès 128,25 → 128,2.
- 149,5-150,25 : l'original montre une image où le tableau semble défilé (150,25) puis revient : panoramique de caméra probable, non reproduit.

## Journaux des essais
| Essai | Résultat |
|---|---|
| `x1`…`x12` | explorations (menu, panneau, liste des colonnes, notifications, popover des valeurs, déconnexion, durée des notifications, infobulles) |
| `d1` | TERMINÉ ; défauts vus : ligne « Modifié il y a… », infobulles « T » et Metabot, 2e édition défilée |
| `d2`, `d3` | TERMINÉ (corrections ci-dessus, chevron des « Sélectionner… ») |
| `essai1.mkv`, `essai2.mkv` | TERMINÉ ; défauts : infobulles « Sélectionner... » (essai1), défilement animé d'une image à 147,45 (essai2) → rAF |
| `d4`, `d5` | **TERMINÉ deux fois de suite** (version finale, `--reset` + compte neuf avant chacun) |
| `essai3.mkv` | **TERMINÉ** ; RETARD max 2,33 s (rechargement après « Ajouter un filtre », 129,1) et 2,3 s en fin (156,5-156,8, rechargement après « Mettre à jour le filtre ») : chaque fois rattrapé par l'ancre posée après le rendu ; `anchors_essai3.json` |
