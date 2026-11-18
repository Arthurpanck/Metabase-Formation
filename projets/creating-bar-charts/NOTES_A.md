# Partie A — 0 → 109,8 s (« Creating bar charts », Metabase 0.65.6 FR, instance :3001)

Scénario : `scenes_a.js`. Départ : `config.start` = question ad hoc sur la table **Products** brute (pas d'amorce `a_amorce` :
la première scène attend la table, gare le curseur hors champ et fait `anchor(0)`). De 0 à 5,9 s la carte titre couvre la fenêtre
au montage : la table est simplement affichée, sans curseur.
Contrôle : `--reset` + compte neuf + `--debug --explore` → TERMINÉ deux fois de suite (`d6`, `d7`, version finale, viewport 1440 × 890) ;
essai chronométré réel sur l'écran privé :91 → `essai2.mkv` TERMINÉ, **aucun RETARD** (images `r2/`, planches `p_r2_*.png` vérifiées).
Dossier de travail : `travail/creating-bar-charts/scen_a/`.

## Scènes et instants (t = vidéo d'origine, relevés à 4 i/s ; t = arrivée du curseur)
| Scène | Plage | Gestes |
|---|---|---|
| `a_table` | 0 → 19,8 | `anchor(0)` : table Products chargée, souris au bord droit, curseur factice caché. 7,75 : le curseur apparaît (1111, 367) dans les lignes ; 8,9 survol du fil d'Ariane « Sample Database » (jusqu'à 9,9) ; 10,4 sous le titre, au-dessus de l'en-tête « Category » ; 14,75 cellule « Gizmo » (1re ligne) ; 15,5 descend le long de la colonne Category (≈ 10e ligne), repos jusqu'à 17,25 ; 18,0 survol « Résumer » ; **clic 19,6** ; `anchor(19.8)` panneau ouvert. |
| `a_resumer` | 19,8 → 35,3 | 23,55-24,0 : « Résumer par » **surligné** à la souris (gauche → droite) ; 24,5-24,75 : « Regrouper par » surligné (droite → gauche), comme l'original ; 26,5 survol puis **clic 26,75** pastille « Nombre » → liste « Fonctions de base » (`anchor(27.0)`) ; 28,0 survol « Nombre de lignes » (sans clic, jusqu'à 32,2) ; 32,5 sort de la liste vers la droite du panneau ; 32,85 Échap (invisible) → liste fermée, métrique inchangée (`anchor(32.95)`) ; 33,5 titre « Regrouper par » ; 34,25 champ « Rechercher... » ; 34,75 « Category » ; **clic 35,1** ; `anchor(35.3)` graphique en barres. |
| `a_infobulles` | 35,3 → 53,75 | curseur sur « Category » jusqu'à 41,5 ; 42,4 barre **Widget** (mi-hauteur) → infobulle « Widget / Nombre 54 » jusqu'à 47,1 ; 47,4 barre **Gizmo** → « Gizmo / Nombre 51 » jusqu'à 53,75. |
| `a_tri` | 53,75 → 61,9 | 54,75 interrupteur « Basculer vers les données » (le trajet passe sur les barres : infobulle Gadget furtive, comme l'original) ; **clic 55,2** ; `anchor(55.4)` vue tableau ; 57,5 en-tête « Nombre » ; **clic 57,75** ; `anchor(58.0)` menu de l'en-tête ; 58,5 survol flèche bas (infobulle « Trier par ordre décroissant ») ; **clic 59,1** ; `anchor(59.3)` tableau trié ; le panneau « Résumer » se referme tout seul (comme l'original) ; 61,0 interrupteur « Basculer vers la visualisation » (recentré) ; **clic 61,7** ; `anchor(61.9)`. |
| `a_couleur` | 61,9 → 85,0 | curseur sur l'interrupteur jusqu'à 75,0 ; 75,75 engrenage (à droite de « Visualisation ») ; **clic 76,0** ; `anchor(76.2)` réglages, onglet « Données » ; 80,4 pastille bleue de « Nombre » (Axe Y) ; **clic 80,65** ; `anchor(80.8)` palette ; 82,25 vert ; **clic 82,6** (#88BF4D) ; `anchor(82.75)` barres vertes ; 84,4 onglet « Affichage » ; **clic 84,8** ; `anchor(85.0)`. |
| `a_affichage` | 85,0 → 99,25 | 85,75 vers la ligne « Ligne d'objectif » ; 86,6 sur son interrupteur (**sans cliquer**) ; 87,5 repos entre les deux interrupteurs jusqu'à 90,2 ; 90,5 interrupteur « Afficher les valeurs sur les points de données » ; **clic 91,35** ; `anchor(91.5)` valeurs 54/53/51/42 au-dessus des barres ; curseur sur l'interrupteur jusqu'à 98,4 ; 98,9 onglet « Axes » ; **clic 99,1** ; `anchor(99.25)`. |
| `a_axes` | 99,25 → 109,8 | 101,9 libellé « Nombre » de l'axe Y du graphique (jusqu'à 103,3) ; 103,6 retour dans le panneau ; `anchor(103.75)` + molette 120 px (le panneau défile jusqu'à la section « Axe Y », comme l'original) ; 104,2 au-dessus du champ ; **clic 104,4** dans « Libellé » (Axe Y) ; 104,65 Ctrl+A (texte « Nombre » surligné) ; `anchor(105.9)` frappe « Nombre de produits » (58 ms/lettre, fin ≈ 107,0, `anchor(107.0)`) — le libellé du graphique change pendant la frappe ; 108,5 le curseur descend ; 109,4 « Terminé » ; **clic 109,65** ; `anchor(109.8)` panneau fermé. |

## ÉTAT EXACT DE FIN (109,8 s) — pour l'amorce de la partie B
- Question ad hoc **non enregistrée** sur Products (Sample Database), graphique **en barres** (`display: "bar"`), titre
  **« Nombre par Category »**, sous-titre « Sample Database / Products ».
- Barres **vertes** (#88BF4D, `color_name: accent1`) triées **Widget 54, Gadget 53, Gizmo 51, Doohickey 42** (tri décroissant sur le
  nombre), valeurs affichées au-dessus des barres (54, 53, 51, 42), axe Y **« Nombre de produits »** (0-60), axe X « Category ».
- Panneau de réglages **fermé**, panneau « Résumer » **fermé** (refermé par le tri à 59,3), aucune fenêtre ouverte. Bas de page :
  « Visualisation » + engrenage, interrupteur tableau/graphique (graphique actif), « Affichage de 4 lignes ».
- Curseur : (200, 855) px CSS (là où était « Terminé » ; après fermeture du panneau il est juste à droite de l'engrenage de
  « Visualisation », en bas à gauche, main). Aucun survol actif.
- URL exacte lue en fin de test (`M.page.url()`, /question#…) :

```
/question#eyJkYXRhc2V0X3F1ZXJ5Ijp7ImRhdGFiYXNlIjoxLCJsaWIvdHlwZSI6Im1icWwvcXVlcnkiLCJzdGFnZXMiOlt7ImFnZ3JlZ2F0aW9uIjpbWyJjb3VudCIseyJsaWIvdXVpZCI6IjEzNWIyMzNmLTVkNjQtNDY1MC1iZmYyLWZjNGU2NDg2YWQ0ZiJ9XV0sImJyZWFrb3V0IjpbWyJmaWVsZCIseyJiYXNlLXR5cGUiOiJ0eXBlL1RleHQiLCJlZmZlY3RpdmUtdHlwZSI6InR5cGUvVGV4dCIsImxpYi91dWlkIjoiZjgzYmMzZDItOWM3YS00MWM0LTg5NDgtMzZlMmNiMTQyZWZkIn0sMThdXSwibGliL3R5cGUiOiJtYnFsLnN0YWdlL21icWwiLCJvcmRlci1ieSI6W1siZGVzYyIseyJsaWIvdXVpZCI6IjJjYTkzMDFmLTQ4YWUtNDFkZC1hMGQ2LTVjMzJiNTcxYzA1YiJ9LFsiYWdncmVnYXRpb24iLHsiYmFzZS10eXBlIjoidHlwZS9JbnRlZ2VyIiwiZWZmZWN0aXZlLXR5cGUiOiJ0eXBlL0ludGVnZXIiLCJsaWIvc291cmNlLW5hbWUiOiJjb3VudCIsImxpYi91dWlkIjoiODIyYTcwMmYtYzRmZi00YzMwLTliMWEtZjM1MTUwZTNkOGYxIn0sIjEzNWIyMzNmLTVkNjQtNDY1MC1iZmYyLWZjNGU2NDg2YWQ0ZiJdXV0sInNvdXJjZS10YWJsZSI6M31dfSwiZGlzcGxheSI6ImJhciIsInR5cGUiOiJxdWVzdGlvbiIsInZpc3VhbGl6YXRpb25fc2V0dGluZ3MiOnsiZ3JhcGguc2hvd192YWx1ZXMiOnRydWUsImdyYXBoLnlfYXhpcy50aXRsZV90ZXh0IjoiTm9tYnJlIGRlIHByb2R1aXRzIiwic2VyaWVzX3NldHRpbmdzIjp7ImNvdW50Ijp7ImNvbG9yIjoiIzg4QkY0RCIsImNvbG9yX25hbWUiOiJhY2NlbnQxIn19fX0=
```
  Décodé : `{"dataset_query":{"database":1,"lib/type":"mbql/query","stages":[{"aggregation":[["count",{…}]],"breakout":[["field",{"base-type":"type/Text",…},18]],"order-by":[["desc",{…},["aggregation",{…},"<uuid du count>"]]],"source-table":3}]},"display":"bar","type":"question","visualization_settings":{"graph.show_values":true,"graph.y_axis.title_text":"Nombre de produits","series_settings":{"count":{"color":"#88BF4D","color_name":"accent1"}}}}`
  (table 3 = PRODUCTS, champ 18 = Products.Category). Les `lib/uuid` sont aléatoires à chaque prise : l'URL ci-dessus est
  valable telle quelle pour l'amorce (`goto`) : **vérifié** (compte neuf, `verif/url_fin.png`) — elle redonne exactement cet état
  (titre, tri, barres vertes, valeurs, libellé Y « Nombre de produits », aucun panneau ouvert).

## Libellés FR exacts vus à l'écran (pour le traducteur)
- Fil d'Ariane de la table : « Sample Database / Products » (icône base de données) ; colonnes ID, Ean, Title, **Category**, Vendor, Price,
  Rating, Created At (noms anglais de la base d'exemple) ; valeurs Gizmo, Doohickey, Widget, Gadget ; pied « Affichage de 200 lignes ».
- Barre d'outils : « Filtre », **« Résumer »**, « Éditeur », « Sauvegarder » ; en-tête : « Rechercher... », « + Nouveau ».
- Panneau « Résumer » : **« Résumer par »** [pastille verte **« Nombre »** ×] « + » ; **« Regrouper par »** [champ « Rechercher... »],
  groupe « PRODUCTS » : ID, Ean, Title, Category, Vendor, Price, Rating, Created At ; bouton vert « Terminé ». Survol de Category :
  icône « i » + « + ».
- Liste de la pastille : champ « Rechercher... », section **« Fonctions de base »** : **« Nombre de lignes »** (surlignée, valeur par défaut),
  « Somme de ... », « Moyenne de ... », « Nombre de valeurs distinctes de ... », « Somme cumulée de ... », « Décompte cumulatif des lignes »,
  « Minimum de ... », « Maximum de ... » (8 entrées ; l'original : « Basic Metrics », 9 entrées dont « Standard deviation of … »).
- Graphique : titre **« Nombre par Category »** (original « Count by Category »), axe Y « Nombre », axe X « Category » ;
  infobulles « Widget ● Nombre 54 », « Gizmo ● Nombre 51 » (original « Category: Widget / Count: 54 ») ; « Affichage de 4 lignes ».
- Interrupteur en bas au centre : « Basculer vers les données » (icône tableau) / « Basculer vers la visualisation » (icône graphique).
- Vue tableau : colonnes « Category », **« Nombre »** ; menu de l'en-tête : deux flèches (infobulle **« Trier par ordre décroissant »** sur la
  flèche bas ; flèche haut = tri croissant) + « Filtrer par cette colonne ».
- Bas gauche : bouton « Visualisation » + **engrenage** (réglages) ; panneau de réglages à gauche, onglets **« Données » / « Affichage » / « Axes »**,
  bouton bleu **« Terminé »**.
- Onglet « Données » : « Axe X » [Category], « Axe Y » [pastille de couleur + « Nombre » + « … »] ; palette 9 colonnes × 3 lignes
  (bleu, **vert**, violet, rouge, jaune, orange, turquoise, indigo, gris).
- Onglet « Affichage » : **« Ligne d'objectif »** (interrupteur), **« Afficher les valeurs sur les points de données »** (interrupteur) ;
  après activation : « Valeurs à afficher » [Certaines | Tout] ; « Mise en forme automatique » [Auto | Compact | Complet].
- Onglet « Axes » : badge « Axe X » : « Afficher le libellé », « Libellé » [Category], « Afficher les lignes et les graduations » [Afficher],
  « Échelle » [Ordinal] ; badge « Axe Y » : « Afficher le libellé », **« Libellé » [Nombre → « Nombre de produits »]**,
  « Plage automatique de l'axe des ordonnées », « Échelle » [Linéaire], « Afficher les lignes et les graduations » [Afficher],
  « Nombre de graduations ».
- Voix : « Count » → « Nombre » (pastille, titre, en-tête, axe) ; « Count of rows » → « Nombre de lignes » ; « Summarize by / Group by »
  → « Résumer par / Regrouper par » ; « Data / Display / Axes tab » → onglets « Données / Affichage / Axes » ; « goal line » →
  « Ligne d'objectif » ; « Show values on data points » → « Afficher les valeurs sur les points de données » ; « y-axis label » →
  « Libellé » de l'« Axe Y » ; « Number of Products » → **« Nombre de produits »** (texte saisi) ; « Done » → « Terminé ».

## Données réellement affichées
- Products : 200 lignes (« Affichage de 200 lignes ») ; dates de Created At en 2025-2028 (base décalée de +3 ans, sans effet ici).
- Nombre par Category (ordre alphabétique) : Doohickey **42**, Gadget **53**, Gizmo **51**, Widget **54** — identique à l'original.
- Après tri décroissant : Widget 54, Gadget 53, Gizmo 51, Doohickey 42 ; axe Y 0-60 (graduations 0, 10 … 60).

## Écarts de version / adaptations
1. Titre « Nombre par Category » (noms de colonnes de la base d'exemple restés en anglais) ; infobulles sans préfixe « Category: » :
   « Widget / ● Nombre 54 ».
2. Liste « Fonctions de base » (8 fonctions, sans écart type) au lieu de « Basic Metrics » (9).
3. La liste de la pastille est refermée par **Échap** (invisible) à 32,85 ; l'original la ferme d'un clic à côté.
4. Le curseur reste visible pendant les temps morts où l'original le masque (36,5-41 sur « Category » ; 93-98 sur l'interrupteur
   des valeurs) ; avant 7,75 il est caché comme dans l'original.
5. Palette à 9 colonnes (gris en plus) ; le vert est toujours la 2e pastille de la 1re ligne (#88BF4D).
6. Le tri referme le panneau « Résumer » (comme l'original) ; l'interrupteur tableau/graphique se recentre ensuite.
7. Le libellé de l'axe Y du graphique change **pendant la frappe** (l'original : ≈ 1,2 s après, à 108,25).
8. Le défilement du panneau « Axes » (103,75) est reproduit par une molette de 120 px : en 0.65 le champ « Libellé » de l'axe Y est déjà
   visible avant, le défilement ne sert qu'à garder le geste.
9. L'original « surligne » le libellé « Count » de l'axe Y du graphique (101,9-103,8) : ici simple survol (texte SVG).

## Outil : capture à hauteur impaire (corrigé par le chef d'orchestre)
- Viewport 1440 × 890 à dpr 1,5 → 2160 × 1335 : libx264 refusait la hauteur impaire, ffmpeg s'arrêtait sans rien écrire et
  `moteur.js` restait **bloqué indéfiniment** à la fin (`await new Promise(r => ff.on('close', r))` sur un ffmpeg déjà sorti) —
  c'est ce qui a fait échouer mon 1er essai (`essai1_echec_1335.log`). Le chef d'orchestre a corrigé `moteur.js` (capture arrondie
  au pair : 2160 × 1334). `essai1.mkv` a été fait avec un config privé h = 888 ; l'essai final (`essai2.mkv`) avec h = 890 et le
  moteur corrigé. Le moteur échoue aussi désormais franchement si ffmpeg s'arrête tôt (corrigé par le chef d'orchestre).

## Points fragiles
- Interrupteurs Mantine : l'`input role=switch` est masqué (clic Playwright refusé) → viser la piste
  `switch.locator('xpath=following-sibling::span[1]')`.
- Fil d'Ariane de la table brute : le lien s'appelle « database icon Sample Database » → regex `/Sample Database$/`.
- Couleur : pastille = `button "#509EE3"` dans le panneau de réglages ; vert = `getByLabel('#88BF4D')` dans le dernier `dialog`.
- Champ du libellé Y = 2e `textbox "Libellé"` du panneau (`nth(1)`) ; frappe par `insertText` sans Échap (PIEGES v6).
- Curseur caché au départ : la souris hors de la fenêtre ne produit pas d'événement → souris au bord droit (1436, 380) puis
  `window.__fcSet(-100,-100)` ; il réapparaît au premier mouvement (7,45 → 7,75).

## Journaux des essais
| Essai | Résultat |
|---|---|
| `x1`…`x6` | explorations (sélecteurs, captures `--explore`) |
| `d1` | ÉCHEC : le fil d'Ariane de la table brute s'appelle « database icon Sample Database » → regex |
| `d2`, `d3` | TERMINÉ ; d2 : curseur visible à t = 0 (souris hors fenêtre sans événement) → caché par `__fcSet` |
| `essai1_echec_1335.log` | ffmpeg refuse 2160 × 1335, moteur bloqué (tué) — corrigé depuis dans `moteur.js` |
| `essai1.mkv` (h = 888) | TERMINÉ ; RETARD 6,58 s à 59,8 : boucle d'attente du tri fausse (1re cellule = en-tête « Category ») → corrigée (Widget avant Doohickey) |
| `d4`, `d5` | interrompus (retour à h = 890 demandé par le chef d'orchestre) |
| `d6`, `d7` | **TERMINÉ deux fois de suite** (version finale, h = 890, `--reset` + compte neuf avant chacun) |
| `essai2.mkv` (h = 890, capture 2160 × 1334) | **TERMINÉ, aucun RETARD** ; écart max anchor/temps réel 0,87 s (rendu du graphique après « Category », 35,3), sinon ≤ 0,47 s ; durée 114,6 s ; `anchors_essai2.json` |
