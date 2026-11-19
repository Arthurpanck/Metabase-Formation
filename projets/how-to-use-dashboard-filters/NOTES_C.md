# Partie C — 156,8 → 288,9 s (« How to use dashboard filters », Metabase 0.65.6 FR, instance mb3 :3003)

Scénario : `scenes_c.js`. Départ : `c_amorce` (SANS tempo, supprimée à la fusion) reconstitue par API l'état de fin de B
(`travail/…/scen_b/ETAT_FIN_B.json`, aligné : même slug `cat%C3%A9gorie`, mêmes mappings, anneau déconnecté), ouvre
`/dashboard/2?cat%25C3%25A9gorie=Doohickey&cat%25C3%25A9gorie=Gadget`, attend 8,915 / 18,760 et la disparition de la ligne
« Modifié il y a… » (piège noté par B), pose le curseur en (512, 456) puis `M.recaler(156.8)` + ancre 156,8.
Contrôle : `--reset` + compte neuf + `--debug --explore` → **TERMINÉ deux fois de suite** (`d23`, `d24`, version finale) ;
essai chronométré réel sur l'écran :93 → **`essai3.mkv` TERMINÉ** (images vérifiées : `s3/planche_s3.jpg`, `s1/planche_haut.jpg`) ;
en plus `d25_brut` (traduction NON corrigée, `TRADUCTION_BRUTE=1`) TERMINÉ : le scénario marche dans les deux cas.
Dossier de travail : `travail/how-to-use-dashboard-filters/scen_c/` (copie du projet : `projet/`, ancres de la prise : `anchors_essai3.json`).

## À faire à la fusion (chef d'orchestre)
1. **Décision : corriger deux fautes de la traduction FR de Metabase 0.65.6.1** (recommandé, fait dans mes essais) :
   - format dayjs des trimestres « [Q]Q » traduit « [T]T » : le sélecteur affiche **« TT TT / TT TT »** au lieu de T1…T4 et la
     pastille **« Créé le: TT 2027 »** (191-289 s : visible ≈ 100 s) ;
   - 69 chaînes à apostrophe doublée : **« Aujourd''hui »** (raccourcis de date, 170-181 s), **« N''est pas »** (opérateurs, 227-229 s).
   La traduction est incluse dans la page HTML (`<script id="_metabaseUserLocalization">`) : `corrigerTraduction(page, base)`
   (exportée par `scenes_c.js`) corrige ces seules chaînes dans les documents HTML servis (page.route, rien d'autre ne passe).
   Elle doit être installée **avant le chargement de la page** : la page est chargée une fois par le moteur avant les scènes, donc
   au début de la 1re scène de A : `await require('./scenes_c.js').corrigerTraduction(M.page, M.cfg.base); await M.page.reload();`
   (puis attente du rendu, avant `anchor(0)`). Elle touche aussi A et B si ces chaînes y apparaissent (trimestres de l'exemple ?).
   Sans elle, mes sélecteurs marchent (trimestre par position, « N'est pas » par position) mais l'écran montre les fautes ci-dessus :
   prévenir le traducteur (ne pas citer « T2 »). Écart à noter dans `videos_fr/README.md` si on corrige.
2. `scenes.js` : `const c = C(M); delete c.c_amorce;` (comme `creating-bar-charts`). `scenes_c.js` exporte la fonction des
   scènes (`module.exports = scenes`) + `module.exports.corrigerTraduction`.
3. Ancres : toutes ≥ 0,06 s d'écart et croissantes (vérifié sur `anchors_essai3.json`) ; la 1re de C est 156,8 (= la dernière de
   B : doublon sans effet). Mes `clic()/survol()` raccourcissent un déplacement qui commencerait avant la dernière ancre.
4. Aucune modification de `preparer_donnees.py`, `ids.json`, disposition ni `outils/`.

## Scènes et instants (t = vidéo d'origine, relevés à 4 i/s ; t = arrivée du curseur ; xy = px CSS 1440 × 836)
| Scène | Plage | Gestes |
|---|---|---|
| `c_filtre_date` | 156,8 → 169,3 | curseur (512, 456) → bord droit (1320, 468) à 157,0, (1402, 471) à 157,5, repos ; 160,6 crayon (infobulle « Modifier le tableau de bord ») ; **clic 161,1** ; le curseur s'écarte aussitôt sous la barre (992, 150) ; ancre 161,4 édition ; 162,4 entonnoir (infobulle « Ajouter un filtre ou un paramètre ») ; **clic 162,9** ; ancre 163,05 menu ; 163,5 « Sélecteur de date » ; **clic 163,85** ; ancre 164,0 panneau ; **clic 164,6** dans « Libellé » + Ctrl+A (« Date » surligné) ; frappe « **Créé le** » 165,3-166,2 ; 166,4 chevron du « Sélectionner... » de l'anneau ; **clic 166,6** ; ancre 166,75 liste ; **clic 167,0** ORDERS > Created At → « Orders.Created At » ; **clic 167,45 « Connexion automatique »** (étape 0.65) → 4 cartes connectées ; ancre 167,6 ; **clic 168,1 « Terminé »** ; ancre 168,25 ; 168,75 « Sauvegarder » ; **clic 169,0** ; le curseur s'écarte (1290, 140). |
| `c_essai_12_mois` | 169,3 → 182,0 | 169,6 widget « Créé le » (original 169,4 : détour pour éviter l'infobulle Metabot) ; **clic 169,9** ; ancre 170,05 raccourcis ; 170,25 « 7 derniers jours » (bout droit) ; 170,75 « 12 derniers mois », immobile ; **clic 181,6** ; ancre 181,95 : 3,113 / 1,532. |
| `c_trimestre` | 182,0 → 189,9 | 182,4 crayon (infobulle) ; **clic 182,9** ; écart (992, 150) ; ancre 183,25 ; **clic 183,85** sur la pastille « Créé le » (pas d'engrenage en 0.65 ; à droite il y a la poignée ⠿) ; ancre 184,0 ; 184,3 à droite de la pastille ; 184,9 « Opérateur de filtre » ; **clic 185,2** ; ancre 185,35 liste ; 186,0 « Mois et année » ; **clic 186,25 « Trimestre et année »** ; 187,0 « Aucune valeur par défaut » (survol) ; **clic 187,6 « Terminé »** ; 188,6 « Sauvegarder » ; **clic 188,8** ; écart (1290, 140). |
| `c_t2` | 189,9 → 212,1 | **clic 190,0** widget « Créé le: 12 mois précédents » ; ancre 190,25 sélecteur « ‹ 2026 › / T1 T2 / T3 T4 » ; **clic 190,75 sur « 2026 »** → grille « 2020 – 2029 » ; **clic 191,25 « 2027 »** ; ancre 191,4 ; **clic 192,3 « T2 »** ; ancre 192,5 : « Créé le: T2 2027 », 1,414 / 615 ; 192,85 juste à droite de l'anneau (hors anneau : pas d'infobulle) ; 194,0 sous la barre d'outils (crayon − 140, + 82) ; **curseur masqué 196,0 → 204,0** (comme l'original) ; 205,0 sous le crayon (+20, +36) ; 207,9 titre de la courbe ; **molette 208,4-208,9 (240 px) : la table** ; survols 209,4 / 210,4 / 211,3 ; **molette 211,5-211,9 : retour en haut**. |
| `c_titre` | 212,1 → 223,5 | 212,7 crayon ; **clic 213,0** ; écart (1080, 150) ; 213,3 entonnoir (infobulle) ; **clic 213,5** ; ancre 213,65 menu ; 214,0 « Texte ou catégorie » ; **clic 214,15** ; ancre 214,25 ; **clic 214,5** « Libellé » + Ctrl+A ; frappe « **Titre** » 214,6-215,4 ; 215,8 chevron « Sélectionner... » de l'anneau ; **clic 216,0** ; ancre 216,15 ; 216,4 Ean ; **clic 216,65 PRODUCT > Title** ; **clic 216,95 « Connexion automatique »** (3 cartes) ; **clic 217,25 × de la notification** (elle cache la table) ; **clic 217,55** « Sélectionner... » de « Commandes + Produits » ; **clic 217,85 PRODUCTS > Title** → « Products.Title » ; ancre 218,0 ; **clic 218,35 « Sauvegarder »** (original 217,4) ; écart (1290, 140) ; **clic 218,85** widget « Titre » (original 218,1) ; ancre 219,0 liste ; frappe « **shoes** » dans « Recherche dans la liste » 219,4-220,0 (comme l'original : absent du storyboard, vérifié sur les images) ; ancre 220,25 ; 221,5-222,25 le curseur longe la recherche puis monte. |
| `c_contient` | 223,5 → 231,2 | 223,5 crayon ; **clic 223,65** (ferme la liste et passe en édition) ; écart (992, 150) ; ancre 223,9 ; **clic 224,8** pastille « Titre » ; ancre 224,95 ; 225,5 à droite de la pastille (+184, +20) ; 226,9 « Opérateur de filtre » ; **clic 227,2** ; ancre 227,35 ; 229,0 « N'est pas » ; **clic 229,3 « Contient »** → « Champ de saisie » coché d'office ; 230,7 « Sauvegarder » ; **clic 231,0** (pas de « Terminé », comme l'original) ; écart (1290, 140). |
| `c_shoes` | 231,2 → 258,0 | **clic 232,4** widget « Titre » → « Contient... » ; ancre 232,6 (champ « Saisir du texte » déjà actif) ; frappe « shoes » 232,95-233,7 ; 234,5 « Ajouter un filtre » ; **clic 234,85** ; ancre 235,0 : 70 / 39 ; 235,6 au pied de la courbe (« avril 2027 ») ; 237,25-239,0 en-tête « Products → Category » de la table (zoom ×2 de l'original 237,2-239,5) ; 240,0 sur la courbe ; 241,0 à droite des filtres (pastille « Titre » + 172) ; **curseur masqué 243,5 → 256,5**. |
| `c_requis` | 258,0 → 273,6 | 258,0 crayon (infobulle jusqu'à 260) ; **clic 260,15** ; écart ; ancre 260,4 ; 261,0 pastille « Catégorie » ; **clic 261,35** ; ancre 261,5 ; 262,0 sur la pastille « Créé le » ; 264,4 « Une seule valeur » ; **clic 264,6** ; 266,2 sous le bouton radio ; **molette 266,5-267,0 : le panneau défile** (comme l'original) ; 267,5 interrupteur « Toujours exiger une valeur » ; **clic 267,9** → « Valeur par défaut (obligatoire) », « Sauvegarder » grisé ; 269,9 « Aucune valeur par défaut » ; **clic 270,25** ; ancre 270,4 liste ; 271,25 Gizmo ; **clic 271,4 Gizmo** ; **clic 271,65 « Mettre à jour le filtre »** ; ancre 271,8 ; **clic 272,4 « Terminé »** ; 273,2 « Sauvegarder » ; **clic 273,4** ; écart (1290, 140). |
| `c_valeur` | 273,6 → 288,9 | **deux états possibles après l'enregistrement (≈ moitié des essais chacun)** : « Catégorie: 2 sélections » + bouton ↻ (comme l'original) → 274,0 survol du ↻ (infobulle « Réinitialiser le filtre à l'état par défaut ») et **clic 274,6** → « Catégorie: Gizmo », 19 ; ou « Catégorie: Gizmo » déjà appliqué → simple survol au même endroit. Ancre 274,75 ; 275,0 / **clic 275,25** widget → liste à valeur unique ; ancre 275,5 ; survols 276,0 recherche, 276,25 Doohickey, 276,5 Gadget, 276,75 Widget, 277,0 Gizmo, 277,25 Gadget ; **clic 277,5 Gadget** ; ancre 277,6 ; 277,75 Doohickey ; **clic 278,0 « Mettre à jour le filtre »** ; 278,75 fin de la pastille ; ancre 278,95 : 35 ; **clic 279,2** pastille → liste ; 280,5 recherche, 280,75 Gizmo, 281,0-281,25 Widget ; **clic 281,6 dans le vide à gauche (98, 321)** → liste fermée ; ancre 281,75 ; **curseur masqué 284,3** ; ancre 288,9. |

## ÉTAT EXACT DE FIN (288,9 s)
- Page **`/dashboard/2?cat%25C3%25A9gorie=Gadget&cr%25C3%25A9%25C3%25A9_le=Q2-2027&titre=shoes`**, mode lecture, en haut,
  aucun panneau ni popover. Curseur **masqué** depuis 284,3 (dernière position (98, 321)).
- Widgets : **« Catégorie: Gadget ↻ »** (pas de ×), **« Créé le: T2 2027 × »**, **« Titre: shoes × »**. Anneau **70 Total**
  (Gadget 50.00 %, Gizmo 27.14 %, Widget 17.14 %, Doohickey 5.71 %) ; nombre **35** ; courbe avril-juin 2027 (0-80) ; table filtrée
  (Incredible Silk Shoes, Synergistic Rubber Shoes… Gadget).
- `GET /api/dashboard/2` (d24 ; les id de « Créé le » et « Titre » sont aléatoires) :
```json
[{"id":"c47e9d1a","name":"Catégorie","slug":"cat%C3%A9gorie","type":"string/=","sectionId":"string","isMultiSelect":false,"default":["Gizmo"],"required":true},
 {"name":"Créé le","type":"date/quarter-year","sectionId":"date","slug":"cr%C3%A9%C3%A9_le","id":"5a3d9d88"},
 {"name":"Titre","type":"string/contains","sectionId":"string","slug":"titre","id":"94b40d3c"}]
mappings : 40 anneau = Créé le (field 13) + Titre (field 17, source-field 14) ; 41 nombre et 42 courbe = Catégorie (18, source-field 14)
+ Créé le (13) + Titre (17, source-field 14) ; 43 table = Catégorie (18, join-alias Products) + Créé le (13) + Titre (17, join-alias Products).
```

## Libellés FR exacts vus à l'écran, phrase par phrase (pour le traducteur)
Nombres au format anglais à l'écran (« 1,414 ») : la voix dit « 1 414 ». Données +3 ans : « Q2 2024 » de l'original = **« T2 2027 »**
(dire « deuxième trimestre 2027 »). Les libellés ci-dessous supposent la correction de traduction (§ fusion 1) ; sans elle :
« Aujourd''hui », « N''est pas », « TT » au lieu de T1-T4.
- **37** (158,9-160,5) « Let's also edit date filter » : rien ne change (« Catégorie: 2 sélections », 18,760 / 8,915) ; infobulle
  **« Modifier le tableau de bord »** à 160,6.
- **38** (161,0-168,0) : bandeau **« Vous êtes en train d'éditer ce tableau de bord. »** [« Annuler »] [« Sauvegarder »] ; infobulle de
  l'entonnoir **« Ajouter un filtre ou un paramètre »** ; menu : **« Sélecteur de date »** (Plage de dates, date spécifique…) — c'est
  « Time » —, « Regroupement temporel », « Emplacement », « Texte ou catégorie », « Nombre », « Booléen », « ID ». Panneau (sans
  onglets pour un filtre de date) : **« Libellé »** [« Date » → **« Créé le »**], « Type de filtre ou de paramètre » [Sélecteur de date],
  « Opérateur de filtre » [Toutes les options], « Valeur par défaut » [Aucune valeur par défaut], « Toujours exiger une valeur »,
  « Déplacer le filtre », « Supprimer », « Terminé ». Cartes : **« Colonne à filtrer »** [« Sélectionner... »] → liste « Rechercher... »,
  ORDERS : Created At ; PRODUCT : Created At ; USER : Birth Date, Created At → **« Orders.Created At »** ; notification **« Connecter
  automatiquement ce filtre à toutes les questions contenant « Orders.Created At » ? »** [**« Connexion automatique »**] → **« Le filtre a
  été connecté automatiquement à toutes les questions contenant « Orders.Created At ». »** [« Annuler »] ; « Connecté automatiquement »
  sous la pastille de la courbe ; « Déconnecter des cartes » apparaît dans le panneau. « pick fields to connect to » = choisir la
  colonne, puis « Connexion automatique » (en 0.65 Metabase la PROPOSE).
- **39** (168,8-170,3) « Save and try it out » : « Terminé », **« Sauvegarder »** (« Enregistrement… » un instant) → nouveau widget
  **« Créé le »** (icône calendrier) à côté de « Catégorie: 2 sélections ».
- **40** (171,6-179,2) : popover : « Aujourd'hui », « Hier », « Semaine précédente », **« 7 derniers jours »**, « 30 derniers jours » |
  « Mois précédent », « 3 derniers mois », **« 12 derniers mois »** | « Plage de dates fixe… », « Plage de dates relative… », « Exclure... ».
  « the date range filter which we saw on the example dashboard » = le filtre « Période » de l'« Aperçu e-commerce » (partie A).
- **41** (180,0-186,3) : à 181,6 « 12 derniers mois » → widget **« Créé le: 12 mois précédents »**, anneau **3,113 Total**, nombre
  **1,532** (l'original : 5,256 / 2,468 ; période relative à la date du jour, 19/11/2026), courbe janvier 2026 → octobre 2026 ; crayon ;
  pastille « Créé le » (« filter settings » : pas d'onglet titré pour un filtre de date ; dire « les réglages du filtre ») ; **« Opérateur de
  filtre »** : Mois et année, **« Trimestre et année »**, Date unique, Plage de dates, Date relative, Toutes les options.
- **42** (189,8-196,2) : « Sauvegarder » ; widget « Créé le: 12 mois précédents » (valeur gardée) → sélecteur **« ‹ 2026 › »** + **T1 T2 /
  T3 T4** ; clic sur l'année → **« 2020 – 2029 »** (2020 … 2029) → **2027** → **T2** → **« Créé le: T2 2027 »** ; anneau **1,414 Total**
  (Gizmo 29.1 %, Widget 27.4 %, Gadget 26.2 %, Doohickey 17.3 %) ; nombre **615** ; courbe **avril 2027, mai 2027, juin 2027**.
- **43** (196,6-203,0) : rien (curseur masqué). « last 7 days » = « 7 derniers jours ».
- **44-45** (204,6-211,2) : défilement vers la table (Aerodynamic Linen Coat, Lightweight Linen Hat, **Incredible Silk Shoes**…,
  « 615 lignes ») puis retour.
- **46** (211,8-213,6) « add a product filter » : crayon, entonnoir, **« Texte ou catégorie »**.
- **47** (218,8-224,3) : (214,3-218,4 : onglets **« Paramètres du filtre »** / « Filtres liés », « Libellé » [« Texte » → **« Titre »**],
  « Opérateur de filtre » [Est], « Comment les gens doivent-ils filtrer sur cette colonne ? » Liste déroulante / Zone de recherche /
  Champ de saisie, « Les gens peuvent choisir » Plusieurs valeurs / Une seule valeur ; colonnes PRODUCT : Ean, **Title**, Category,
  Vendor ; USER : Address, Email, Password, Name, Source → **« Product.Title »** ; « Connexion automatique » ; table : PRODUCTS > Title
  → **« Products.Title »** ; « Sauvegarder ».) Widget **« Titre »** → liste **« Recherche dans la liste »**, « Tout sélectionner »,
  Aerodynamic Bronze Hat… ; « shoes » tapé → **« Sélectionner ceux-ci »**, Awesome Concrete Shoes, Awesome Cotton Shoes, Enormous
  Marble Shoes, Gorgeous Concrete Shoes, Incredible Silk Shoes, Mediocre Rubber Shoes, Sleek Plastic Shoes… ; « Ajouter un filtre ».
- **48** (224,9-226,6) : crayon, pastille « Titre », panneau.
- **49** (227,5-231,1) « change the filter operation to contains » : **« Opérateur de filtre »** [Est] : Est, N'est pas, **« Contient »**,
  Ne contient pas, Commence par, Se termine par → « Contient » ; « Comment les gens… » passe tout seul à **« Champ de saisie »** ;
  « Sauvegarder ».
- **50** (232,2-236,7) « input box » : popover **« Contient... »**, champ **« Saisir du texte »**, bouton **« Ajouter un filtre »** →
  **« Titre: shoes »** ; anneau **70 Total** (Gadget 50.00 %, Gizmo 27.14 %, Widget 17.14 %, Doohickey 5.71 %), nombre **39**.
- **51** (237,7-239,0) : table : Incredible Silk Shoes, Synergistic Rubber Shoes (Gadget)… ; curseur sur « Products → Category ».
- **52-54** (240,9-257,7) : rien (curseur masqué 243,5-256,5).
- **55** (258,2-260,3) : infobulle « Modifier le tableau de bord ».
- **56** (261,4-267,9) : pastille **« Catégorie »** → panneau ; **« Les gens peuvent choisir »** → **« Une seule valeur »** ; le panneau
  défile ; **« Toujours exiger une valeur »** (« Lorsque cette option est activée, les utilisateurs peuvent modifier la valeur ou la
  réinitialiser, mais ne peuvent pas la supprimer complètement. »).
- **57** (268,3-271,1) : **« Valeur par défaut (obligatoire) »** ; « Sauvegarder » grisé ; liste « Recherche dans la liste », Doohickey,
  **Gizmo**, Gadget, Widget, bouton « Définir par défaut » → après le choix **« Mettre à jour le filtre »** → valeur par défaut **Gizmo**.
- **58** (272,3-274,1) : « Terminé », « Sauvegarder » → **« Catégorie: 2 sélections »** + bouton ↻ (infobulle **« Réinitialiser le filtre
  à l'état par défaut »**) → **« Catégorie: Gizmo »**, nombre **19** ; (ou directement « Catégorie: Gizmo », 19 : ne pas décrire le clic).
- **59** (274,5-278,4) : liste à valeur unique (pas de cases) : Doohickey, Gadget, **Gizmo** (en surbrillance), Widget, « Définir par
  défaut » grisé → **Gadget** (le mot va dans la recherche) → **« Mettre à jour le filtre »** → **« Catégorie: Gadget »** avec ↻ et
  **sans ×** : « no option to remove a filter » ; nombre **35**.
- **60** (278,4-282,2) : liste rouverte puis refermée (clic à côté).
- **61-63** (284,4-299,0) : écran final immobile (curseur masqué) ; fondu de fin 288,9.

## Écarts avec l'original (version 0.65)
1. « Time » = « Sélecteur de date » (même 1re place) ; libellé par défaut « Date » (original « Date Filter ») ; le libellé n'a pas le
   focus : clic dans « Libellé » (l'original clique aussi) + Ctrl+A.
2. Connexion automatique **proposée** : clic « Connexion automatique » en plus (167,45 ; 216,95). Pour « Titre », la table (jointure
   explicite) n'est pas connectée d'office : × de la notification (qui la couvre), « Sélectionner... » de la table, PRODUCTS > Title.
   « Sauvegarder » à 218,35 (original 217,4) et widget « Titre » à 218,85 (218,1) ; la frappe « shoes » (219,4) retombe à l'heure.
3. Pas d'engrenage sur les pastilles en édition : clic sur la pastille (183,85 ; 224,8 ; 261,35).
4. Sélecteur trimestre : pas de menu déroulant des années : clic sur « 2026 » → grille 2020-2029 → 2027 (l'original choisit 2024,
   année en cours). Pastille « T2 2027 » (corrigée, voir fusion 1).
5. « 12 derniers mois » → « 12 mois précédents », 3,113 / 1,532 (original 5,256 / 2,468).
6. Après « Sauvegarder » (273,4), 0.65 garde « 2 sélections » + ↻ (comme l'original, qui clique « Reset filter to default state »
   à 274,6) ou applique déjà Gizmo : les deux cas sont gérés.
7. Liste à valeur unique : le choix s'inscrit dans la recherche ; boutons « Définir par défaut » / « Mettre à jour le filtre ».
8. Curseur écarté juste après chaque clic crayon / « Sauvegarder » (vers (992, 150) / (1290, 140)) : sinon infobulles « Ajouter un titre
   ou du texte » et « Discuter avec Metabot » (absentes de l'original) ; arrivée sur « Créé le » à 169,6 au lieu de 169,4.
9. « Sélectionner... » visés sur le chevron (infobulle « Sélectionner... » sur le texte en prise réelle, vu par B).
10. Défilement rendu à l'édition (piège de B) : le conteneur est maintenu en haut 3 s après chaque clic crayon (rAF ; sans effet ici).
11. 278,0-278,75 : en remontant de « Mettre à jour le filtre », le curseur passe sur l'anneau → infobulle ECharts brève (l'original
    affiche à ce moment un indicateur de chargement).
12. Toutes les infobulles de survol de l'original (crayon, entonnoir, ↻) sont reproduites ; l'en-tête de table survolé (237-239) prend
    un fond bleu clair en 0.65.

## Doutes
- Valeur par défaut : le storyboard la disait illisible ; sur mes images de l'original (271,3) c'est **Gizmo** (2e de la liste
  Doohickey, Gizmo, Gadget, Widget) puis **Gadget** à 277,5 : chiffres 19 puis 35 identiques à l'original (vérifiés par API).
- « Done » (168,1 ; 187,6 ; 272,4) datés par la fermeture du panneau (bouton hors champ dans l'original).
- 170,25 : l'original passe entre « Last Week » et « Last 7 Days » ; ici « 7 derniers jours ».
- RETARD jusqu'à 5,4 s pendant la prise (217-237 : attentes de rendu sous charge) : rattrapé par les ancres (chaque geste a ses
  deux ancres ; seul segment réel > visé + 1 s : 217,25 → 217,31, disparition de la notification, compressée au montage).

## Journaux des essais
| Essai | Résultat |
|---|---|
| `e1`…`e4`, `d1`…`d12` | explorations et mise au point (slug, auto-connexion, sélecteur trimestre, liste des titres, panneau, valeur par défaut) |
| `d13`…`d16` | TERMINÉ ; ancres trop serrées → enveloppes `clic/survol/etat` ; état après enregistrement non déterministe → deux branches |
| `essai.mkv`, `essai2.mkv` | TERMINÉ ; défauts vus : infobulles Metabot / « Ajouter un titre ou du texte », infobulle de l'anneau (192,85), infobulle « Sélectionner... » → corrigés |
| `d23`, `d24` | **TERMINÉ deux fois de suite** (version finale, `--reset` + compte neuf avant chacun) |
| `essai3.mkv` | **TERMINÉ** (version finale, écran :93) ; ancres croissantes, écart ≥ 0,06 ; `anchors_essai3.json` |
| `d25_brut` | TERMINÉ avec la traduction NON corrigée (`TRADUCTION_BRUTE=1`) : « Aujourd''hui », « TT 2027 », « N''est pas » à l'écran |
