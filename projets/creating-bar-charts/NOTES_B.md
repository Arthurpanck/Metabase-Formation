# Partie B — 109,8 → 194,5 s (« Creating bar charts », Metabase 0.65.6 FR)

Scénario : `scenes_b.js` (via `travail/creating-bar-charts/scen_b/scenes.js`). Instance : http://localhost:3002.
Contrôle : après `--reset` + compte neuf, TERMINÉ en `--debug --explore` deux fois de suite avec le code final (d2, d3), puis prise
réelle chronométrée sur l'écran :92 (`essai.mkv`, h 890, TERMINÉ, RETARD max 1,50 s). Captures vérifiées à l'œil : d1-d3/, `essai_img/`
(26 images de `essai.mkv` aux instants clés).

## Scènes et instants (original relevé à 4 i/s, ±0,25 s ; t = arrivée du curseur)
| Scène | Plage | Gestes |
|---|---|---|
| `b_amorce` | sans tempo | URL `/question#…` ad hoc (Products, Nombre par Category, tri décroissant, barres `#88BF4D`, `graph.show_values`, titre Y « Nombre de produits »), curseur posé en (200, 853) ; `M.recaler(109.8)` pour le test isolé. **À SUPPRIMER à la fusion.** |
| `b_vers_orders` | 109,8 → 127,3 | anchor(109,8) ; curseur au repos (masqué dans l'original) ; 121,0 réapparaît en bas (420, 835) ; 121,3 sur la barre Widget (infobulle fugitive « Widget / Nombre 54 », comme l'original) ; 121,75 vers le haut ; 122,05 titre « Nombre par Category » ; 122,6 survol du fil « Sample Database » ; **clic 122,9** → page « Bases de données » (anchor 123,05) ; 125,0 survol Accounts ; 125,5 survol Orders ; **clic 126,6** ; anchor(127,3) quand la table est rendue. |
| `b_filtre` | 127,3 → 152,0 | le curseur reste sur la table (139,6 léger déplacement) ; 141,4 survol « Filtre » ; **clic 141,9** (liste des colonnes, anchor 142,05) ; 142,5 champ « Rechercher... » ; 143,5 survol « Created At » ; **clic 144,25** (raccourcis de date) ; 145,0 « Aujourd'hui » ; 145,5 « Semaine précédente » ; 146,1 « Mois précédent » ; 146,6 « 3 derniers mois » ; **147,15 arrivée sur « 12 derniers mois »** (= choix « Last 12 months ») ; 148,0 glisse de 40 px sur l'option et attend ; **clic 151,65** (= « Apply filters ») ; anchor(152,0) à la table filtrée. |
| `b_resumer` | 152,0 → 165,6 | 154,75 survol « Résumer » ; **clic 154,9** (anchor 155,05) ; 156,0 pastille « Nombre » (on la garde) ; 157,0 « Résumer par » ; 157,75 champ « Rechercher... » ; 158,5 Product ID ; 158,75 Total (« Regroupement en classes automatique ») ; 159,0 Quantity ; 159,3 titre PRODUCT ; 159,4-159,8 molette (6 × 60 px, la liste défile vers PRODUCT comme l'original) ; 160,15 survol Category ; **clic 160,9** → barres bleues (anchor 161,05) ; 162,0 survol Created At (ORDERS) ; 162,5 sur « par mois » ; **clic 162,75** (menu) ; 163,75 survol « Année » ; 164,05 « Trimestre » ; **clic 164,2** → 4 courbes (anchor 164,5) ; **clic « Terminé » 165,3** ; anchor(165,6). |
| `b_barres` | 165,6 → 183,0 | dérive sous le graphique (166,3 / 167,6 / 169,0) ; 172,15 survol « Visualisation » ; **clic 172,3** (sélecteur, anchor 172,5) ; 173,55 dans le panneau ; 174,0 survol « Barres » ; **clic 174,35** → barres groupées (anchor 174,6) ; dérive 176,5 / 177,6 (panneau de gauche) puis **sous l'axe X** 178,6 / 180,0 / 181,6 / 182,5 (en bas à droite pendant le zoom ×1,42 de 179,0 à 183,7). |
| `b_filtre_annee` | 183,0 → 194,5 | 183,05 passe à gauche SOUS les barres (380, 765), 183,6 monte sur la pastille ; **clic 184,2** (popover, anchor 184,45) ; 185,65 survol onglet « Précédent » ; **clic onglet « Actuel » 186,35** (original : menu d'unité) ; **187,3 arrivée sur « Année »** (original : choix « years ») → infobulle « Là, tout de suite, c'est janv. 1 – déc. 31, 2026 » ; micro-déplacements sur le bouton à 188,4 / 189,4 / 191,0 / 192,5 (original : champ « 12 », saisie « 1 », survol de l'aperçu, arrivée sur « Update filter ») ; **clic « Année » 193,3** (= « Update filter ») ; anchor(193,5) pastille changée ; anchor(194,1) graphique recalculé ; anchor(194,5). |

## ÉTAT EXACT DE FIN à 194,5 s (pour la partie C)
- Question ad hoc **non enregistrée** sur Orders, titre « Nombre par Product → Category et Created At: Trimestre », sous-titre
  « Sample Database / Orders ».
- **1 filtre** : pastille « Created At est cette année » (badge « 1 » à côté de « Filtre »). Popover du filtre **fermé**.
- Regroupement : Product → Category, puis Created At: Trimestre. Résumé : Nombre.
- Affichage : **Barres** (barres groupées, non empilées), 4 séries Doohickey (vert), Gadget (jaune), Gizmo (violet), Widget (orange),
  axe X Q1 2026 → Q4 2026, axe Y « Nombre » 0-350, aucun réglage de visualisation (`visualization_settings: {}`), `displayIsLocked`.
- **Sélecteur de type « Visualisation » OUVERT à gauche**, « Barres » actif (rond bleu), bouton « Terminé » en bas du panneau,
  bouton « Visualisation » enfoncé dans le pied. Réglages (engrenage) jamais ouverts.
- Bas du graphique : « Voir [Cette année ▾] par [Trimestre ▾] » ; pied « Affichage de 16 lignes ».
- Curseur ≈ (189, 278) px CSS (là où était le bouton « Année », entre les icônes Aire/Barres et Nuage de points/Camembert).
- URL exacte de fin (`M.page.url()`, les `lib/uuid` changent à chaque prise) :
  `http://localhost:3002/question#` + base64 de
  `{"dataset_query":{"database":1,"lib/type":"mbql/query","stages":[{"aggregation":[["count",{…}]],"breakout":[["field",{"base-type":"type/Text","effective-type":"type/Text","source-field":14,…},18],["field",{"base-type":"type/DateTime","effective-type":"type/DateTime","temporal-unit":"quarter",…},13]],"filters":[["time-interval",{…},["field",{…},13],0,"year"]],"lib/type":"mbql.stage/mbql","source-table":2}]},"display":"bar","displayIsLocked":true,"visualization_settings":{}}`
  Équivalent en MBQL « legacy » pour une amorce de la partie C : `source-table 2, filter ["time-interval",["field",13,null],"current","year"],
  aggregation [["count"]], breakout [["field",18,{"source-field":14}],["field",13,{"temporal-unit":"quarter"}]], display "bar"`, puis
  clic sur « Visualisation » (le `c_amorce` actuel de scenes_c.js fait déjà cela).

## LIBELLÉS FR EXACTS vus à l'écran (pour le traducteur)
- Départ : titre « Nombre par Category », sous-titre « Sample Database / Products », axe Y « Nombre de produits », axe X « Category » ;
  infobulle de la barre : « Widget » / « ● Nombre 54 ». Boutons « Filtre », « Résumer », « Éditeur », « Sauvegarder ».
- Page de la base : titre « Bases de données », fil « BASES DE DONNÉES > SAMPLE DATABASE », lien « Découvrir nos données » ; cartes
  Accounts, Analytic Events, Feedback, Invoices, Orders, People, Products, Reviews (mêmes 8 tables, même grille 3 colonnes que l'original).
- Table : fil « Sample Database / Orders » (+ icône « Plus d'infos »), colonnes ID, User ID, Product ID, Subtotal, Tax, Total,
  Discount ($), Created At, Quantity ; pied « Affichage des 2,000 lignes premiers ».
- « Filtre » : popover avec champ « Rechercher... », groupe « Orders » (ID, User ID, Product ID, Subtotal, Tax, Total, Discount,
  Created At, Quantity), puis « Product », « User ». Après « Created At » : en-tête « < Created At », raccourcis « Aujourd''hui »
  (sic, apostrophe doublée : bug de traduction 0.65, **ne pas citer**), « Hier », « Semaine précédente », « 7 derniers jours »,
  « 30 derniers jours », « Mois précédent », « 3 derniers mois », « **12 derniers mois** », « Plage de dates fixe… »,
  « Plage de dates relative… », « Exclure... ».
- Pastille après application : « **Created At est dans le/la 12 mois précédents** » (sic) ; dans le bas du graphique « Voir
  [**12 mois précédents**] par [Trimestre] ». Voix conseillée : « les 12 derniers mois » (libellé du menu).
- « Résumer » (bouton vert quand ouvert) : « Résumer par » [pastille « Nombre » ✕] +, « Regrouper par », champ « Rechercher... »,
  groupes « ORDERS », « PRODUCT », « USER » ; survol d'un nombre → « Regroupement en classes automatique » (tronqué
  « Regroupement en … ») ; survol de Created At → « par mois » (bouton « Compartiment temporel ») et « + » (« Ajouter une dimension ») ;
  ligne choisie verte avec ✕ ; bouton vert « **Terminé** ».
- Menu temporel : Minute, Heure, Jour, Semaine, Mois, **Trimestre**, Année, « Plus… » ; ligne devenue « Created At — par trimestre ».
- Titres successifs : « Nombre par Product → Category » (barres bleues, axe « Product → Category », axe Y « Nombre ») puis
  « **Nombre par Product → Category et Created At: Trimestre** » (4 courbes, légende Doohickey, Gadget, Gizmo, Widget, axe X
  « Created At: Trimestre », trimestres écrits « Q4 2025 », « Q1 2026 »… — **pas « T1 »**).
- Sélecteur « Visualisation » : Courbe (actif), Aire, **Barres**, Combiné, Barres horizontales, Nuage de points, Camembert, Table,
  Tableau croisé dynamique, Carte arborescente, « AUTRES GRAPHIQUES › » ; bouton « Terminé ». Après le clic : « Barres » actif
  avec petit engrenage.
- Popover de la pastille : flèche « Retour », onglets « **Précédent** » (actif) / « **Actuel** » / « Suivant » ; Précédent :
  champ « 12 » (Intervalle), « mois » (Unité), bouton « À partir de… », interrupteur « Inclure ce mois-ci », aperçu
  « nov. 1, 2025 – oct. 31, 2026 », bouton « **Mettre à jour le filtre** ». Actuel : boutons « Jour », « Semaine », « Mois »,
  « Trimestre », « **Année** » ; infobulle de « Année » : « **Là, tout de suite, c'est janv. 1 – déc. 31, 2026** ».
- Après le clic : pastille « **Created At est cette année** », bas du graphique « Voir [**Cette année**] par [Trimestre] »,
  « Affichage de 16 lignes ».
- (non montré, pour mémoire : le menu « Unité » contient « ${ 0 } minutes », autre bug de traduction 0.65.)

## DONNÉES réellement affichées (base d'exemple 0.65.6, date du jour 18/11/2026)
- Products par Category : Widget 54, Gadget 53, Gizmo 51, Doohickey 42 (identique à l'original).
- Orders, « 12 derniers mois » = **nov. 1, 2025 – oct. 31, 2026** (12 mois complets, mois en cours exclu ; original : May 1, 2023 –
  Apr 30, 2024). Par catégorie (barres bleues 161 s) : Doohickey 713, Gadget 819, Gizmo 710, Widget 871 (axe 0-1,000).
  Par trimestre : Q4 2025 = 315 (novembre-décembre seulement), Q1 2026 = 667, Q2 2026 = 773, Q3 2026 = 1004, Q4 2026 = 354
  (octobre seulement). Barres groupées 174-193 s : max ≈ 263 (Widget Q3 2026), axe 0-300.
  ⇒ phrase 44 (« the bar chart shows the first two quarters from 2024 ») : à l'écran, **T4 2025 (partiel), les trois premiers
  trimestres 2026 et octobre 2026** ; dire par exemple « le graphique couvre de fin 2025 à octobre 2026 ».
- Orders, « Cette année » (2026) : Q1 667, Q2 773, Q3 1004, Q4 1166 (total 3610) ; par catégorie Doohickey 805, Gadget 938,
  Gizmo 864, Widget 1003 — **exactement les chiffres de 2023 dans l'original**. Barres : Doohickey 133/167/243/262,
  Gadget 170/208/257/303, Gizmo 172/174/241/277, Widget 192/224/263/324 ; axe 0-350.
  ⇒ phrases 45-51 : « 2023 » de l'original = **2026** ici ; « 1er janvier au 31 décembre 2026 » (infobulle).
- Nombres au format anglais (« 2,000 ») malgré l'interface FR.

## Écarts de version et choix (PROCEDURE §3 bis)
- **Filtre** : 0.65 n'a plus la grande fenêtre « Filter by » ni « Apply filters ». Chemin : « Filtre » → liste des colonnes →
  « Created At » → raccourci « 12 derniers mois », qui applique tout de suite. Pour garder l'instant de l'application (151,65), le
  curseur arrive sur l'option à 147,15 (instant du choix dans l'original) et clique à 151,65. Les survols de l'original
  (Today / Last month / « … ») deviennent des survols de la liste verticale (Aujourd'hui → 3 derniers mois).
- **Regroupement** : comme l'original, le bouton « par mois » d'une ligne non choisie → « Trimestre » AJOUTE le 2ᵉ regroupement
  (pas besoin du « + »). La sélection ne remonte pas en haut de liste.
- **Modification du filtre** (DÉCISION du chef d'orchestre) : année 2026 complète au lieu de « previous year » ; onglet « Actuel »
  → « Année ». Le bouton « Année » applique au clic (pas de « Mettre à jour le filtre » dans cet onglet) : clic gardé à 193,3.
  Il n'y a ni champ numérique ni aperçu sous la liste : l'infobulle du bouton (dates 1er janv. – 31 déc. 2026) remplace l'aperçu
  et reste affichée de ≈ 187,8 à 193,3 pendant que le curseur fait de petits mouvements sur le bouton.
- Sélecteur de visualisation 0.65 : 10 types + « AUTRES GRAPHIQUES » (l'original : Table, Bar, Line, Row… OTHER CHARTS) ; « Barres »
  est la 3ᵉ icône (l'original : 2ᵉ). Il reste ouvert après le choix, comme l'original.
- Le curseur reste visible de 109,8 à 121 (l'original le masque).
- Infobulles ECharts : le curseur ne traverse jamais les barres entre 174,6 et 184,2 (vu en d1 : une infobulle « Q3 2026 » restait
  affichée, séries estompées, sous le popover du filtre quand le curseur quittait le graphique vers la pastille). Trajets par le
  panneau de gauche et sous l'axe X.

## Montage (vérifié par le calcul avec `composer.py`, point fixe)
- Zoom ×2 (185,6-194,2), point fixe (204, 81) : zone visible ≈ x −39 → 963, y −18 → 545 px CSS ; popover (x 32-430, y 160-350),
  infobulle (x 63-307, y 222-244) et curseur y sont entièrement. Zoom ×1,418 (179,0-183,7), point fixe (1014, 535) : zone ≈
  x 100 → 1440, y 74 → 870 ; graphique, barre « Voir … par … » (y ≈ 808) et curseur (≈ 1230-1255, 766-786) y sont.
- Rien à changer dans `config.json > montage` pour cette partie.

## À signaler (outils / config)
- Viewport 1440×890 × dpr 1,5 → capture 2160×1335 (hauteur impaire) : libx264 refusait et `moteur.js` restait bloqué en attendant
  la fermeture d'un ffmpeg déjà mort (premier essai perdu, `essai_echec_1335.log`). **Corrigé par le chef d'orchestre dans
  moteur.js** (capture arrondie au pair : 2160×1334). Reste à rendre générique : ne plus attendre `ff.on('close')` si ffmpeg est
  déjà sorti (sinon le moteur se bloque au lieu d'échouer). Essai final refait avec `h: 890` (config privée identique au projet,
  sauf `base`).

## Journaux des essais
| Essai | Résultat |
|---|---|
| x1-x5 | exploration des écrans (sélecteurs, menus, onglet Actuel, infobulle de « Année ») |
| d1 (`--debug --explore`) | TERMINÉ ; défaut vu sur les captures : infobulle ECharts collée sous le popover → trajets corrigés |
| d2 (`--debug --explore`, code final) | TERMINÉ (55,2 s) |
| d3 (`--debug --explore`, code final) | TERMINÉ (55,3 s) |
| essai --record (h 890, moteur d'origine) | ffmpeg refuse 2160×1335, moteur bloqué (timeout) |
| essai_h888.mkv (--record, :92, config privée h 888) | TERMINÉ (86,9 s), RETARD max 1,82 s ; images vérifiées (`essai_img_h888/`) |
| **essai.mkv** (--record, écran :92, **h 890**, moteur corrigé, 3 prises en parallèle sur la machine) | **TERMINÉ** (86,5 s), capture 2160×1334 ; RETARD max **1,50 s** (t = 165,7 : rendu des 4 courbes puis « Terminé ») ; 0,7-0,8 s de 161,2 à 164,1 (rendu des barres « Category » ≈ 1 s) et 1,28-0,70 s de 166,6 à 168,2, rattrapés à 171,0 ; tous les autres gestes à ≤ 0,4 s ; écart réel-cible max des anchors 1,6 s ; tableau filtré rendu ≈ 1,3 s après le clic. 26 images vérifiées (`essai_img/`), mêmes écrans qu'en debug. |
