# Partie C — 194,5 → 278,0 s (« Creating bar charts », Metabase 0.65.6 FR)

Scénario : `scenes_c.js` (via `scenes.js`). Instance de mise au point : http://localhost:3003. Contrôle : après `--reset` et un
compte neuf, TERMINÉ en `--debug --explore` deux fois de suite (d10, d11, version finale ; d8, d9 avant les derniers réglages de
tempo), puis prise réelle chronométrée TERMINÉ sur un écran à part (`travail/creating-bar-charts/scen_c/essai3.mkv`, RETARD max 0,64 s,
voir « Journaux »). Captures vérifiées à l'œil : d9/, d11/ (état de chaque étape), images extraites de `essai3.mkv` (`scen_c/img3/`).

## Scènes et instants (original relevé à 4 i/s, 8 i/s pour la palette ; ±0,25 s)
| Scène | Plage | Gestes (t = arrivée du curseur) |
|---|---|---|
| `c_amorce` | sans tempo | URL `/question#…` ad hoc (Orders, filtre `time-interval current year`, Nombre par Product → Category + Created At: Trimestre, `display: bar`, `displayIsLocked: true`), clic « Visualisation » -> sélecteur de type, « Barres » actif ; curseur posé 83 px à gauche de « Voir », 12 px plus haut. **À SUPPRIMER à la fusion** (la partie B laisse cet état). |
| `c_engrenage` | 194,5 → 213,8 | anchor(194,5) ; curseur immobile en bas du graphique jusqu'à 210,6 (l'original le masque de 196,5 à 210,5) ; survol de l'**engrenage de la tuile « Barres »** 211,5 (il apparaît au survol, comme l'original) ; « or down here, this gear button » : clic sur l'**engrenage à droite de « Visualisation »** (en bas à gauche) 213,6 (départ 212,6 ; l'original masque le curseur 212,5-213,6) ; anchor(213,75) à l'ouverture des réglages (onglet « Données »). |
| `c_affichage` | 213,8 → 235 | survol onglet « Affichage » 215,75 ; clic 216,0 ; anchor(216,25) ; **surlignage du mot « Empilement »** à la souris (l'original surligne « Stacking ») : `dragAt(216,5)` arrivée 217,0, appui 217,25, glissé 217,4-217,9, relâché 218,05 ; 219,45 clic sur « Ne pas empiler » (déjà coché, sans effet : efface le surlignage comme l'original à 219,5) ; clic « Empiler » 220,1 -> anchor(220,4) ; clic « Empiler - 100% » 221,2 -> anchor(221,45) ; clic « Empiler » 222,6 -> anchor(222,85) ; survol du libellé « Afficher les valeurs sur les points de données » 224,25 ; survol de l'interrupteur 225,5 ; clic 225,9 -> anchor(226,1) (totaux affichés) ; 226,9 le curseur s'écarte en bas à droite de l'interrupteur, au bord du panneau, immobile jusqu'à 235,4. |
| `c_donnees` | 235 → 249 | survol onglet « Données » 235,95 ; clic 236,1 ; anchor(236,3) ; curseur sur l'onglet jusqu'à 241,5 ; survol de la poignée ⠿ de « Doohickey » 242,25 ; `dragAt(242,85)` : appui ≈ 243,6, glissé 243,75-244,6 jusque sous « Widget », relâché ≈ 244,75 (anchor) ; `at(245,0)` + anchor(245,0) : ordre Gadget, Gizmo, Widget, Doohickey ; 245,6 flèche juste sous la pastille verte (départ 245,25) ; clic sur la pastille verte de Doohickey 246,4 -> palette (anchor 246,6) ; 248,15 sur la poignée ; 248,75 **clic sur la poignée** (hors palette) -> la palette se ferme sans choix (anchor 248,9). |
| `c_axe_x` | 249 → 278 | curseur immobile sur la poignée de Doohickey jusqu'à 256,5 (comme l'original) ; `dragAt(256,5)` : arrivée sur la poignée de « Product → Category » 257,0, appui 257,25, glissé 257,4-258,25 au-dessus de « Created At: Trimestre », relâché ≈ 258,4 (anchor) ; 0.65 redessine aussitôt (original : redessin à 258,79, Metabase plus lent) ; `at(258,5)` + anchor(258,5) quand les séries « Q1 2026… » et le total « 1,003 » sont là ; **260,25 le curseur disparaît** (comme l'original, `visibility:hidden` sur le curseur factice), immobile sur la poignée, hors du graphique ; anchor(278,0). |

## ÉTAT EXACT DE FIN à 278 s
- Question ad hoc **non enregistrée** (URL `/question#…`, jamais « Sauvegarder »), titre « Nombre par Product → Category et Created At:
  Trimestre », fil « Sample Database / Orders », pastille de filtre « Created At est cette année ✕ », badge « 1 » sur « Filtre ».
- Type **Barres**, **empilées**, **valeurs affichées** (« Valeurs à afficher » = Certaines, « Valeurs empilées à afficher » = Total).
  `visualization_settings` lus dans l'URL de fin : `{"graph.dimensions":["CATEGORY","CREATED_AT"], "graph.metrics":["count"],
  "graph.series_order":null, "graph.series_order_dimension":null, "graph.show_values":true, "stackable.stack_type":"stacked"}`.
  Dimensions inversées : axe X = **Product → Category** (Doohickey, Gadget, Gizmo, Widget), séries = **Created At: Trimestre** (Q1 2026, Q2 2026, Q3 2026, Q4 2026, couleurs automatiques violet, vert, bleu, indigo).
  Totaux au-dessus des barres : 805, 938, 864, 1,003 ; axe Y « Nombre » 0-1,200 ; titre d'axe X « Product → Category ».
  La couleur de Doohickey n'a pas été changée ; l'ordre de séries réglé plus tôt (Doohickey en dernier) ne se voit plus (séries = trimestres).
- **Panneau de réglages OUVERT, onglet « Données »** (comme l'original de 258 à 277,9) : « Axe X » [⠿ Product → Category ✕] [⠿ Created At:
  Trimestre ✕], séries Q1 2026 … Q4 2026 (pastille, « … », ✕), « Axe Y » [Nombre …], bouton « Terminé » en bas. Aucune palette ni
  menu ouvert. Barre « Voir [Cette année ▾] par [Trimestre ▾] » sous le graphique ; pied « Visualisation ⚙ », « Affichage de 16 lignes ».
- **Curseur masqué** depuis 260,25 ; dernière position ≈ (52, 287) px CSS, sur la poignée de « Product → Category » (panneau de gauche).

## Libellés FR exacts vus à l'écran (pour le traducteur)
- Sélecteur de type (panneau gauche) : tuiles « Courbe », « Aire », **« Barres »** (active, bleue), « Combiné », « Barres horizontales »,
  « Nuage de points », « Camembert », « Table », « Tableau croisé dynamique », « Carte arborescente », lien « AUTRES GRAPHIQUES › »,
  bouton « Terminé ». Au survol de la tuile active : petit **engrenage** en haut à droite du rond (pas d'infobulle).
- Bas de l'écran : bouton « **Visualisation** » + bouton **engrenage** juste à droite (pas d'infobulle) ; bascule tableau / graphique ;
  « Affichage de 16 lignes ».
- Réglages : onglets « **Données** », « **Affichage** », « **Axes** ».
  - Données : « Axe X » : « Created At: Trimestre » (avec « … » et ✕), « Product → Category » (✕) ; séries « Doohickey », « Gadget »,
    « Gizmo », « Widget » (poignée ⠿, pastille de couleur, « … », ✕) ; « Axe Y » : « Nombre » (« … »).
  - Affichage : « **Empilement** » : ( ) « **Ne pas empiler** » (coché au départ), ( ) « **Empiler** », ( ) « **Empiler - 100%** » ;
    interrupteurs « Empiler les séries » (nouveau en 0.65, non touché), « Ligne d’objectif », « **Afficher les valeurs sur les points de
    données** » ; après activation : « Valeurs à afficher » [Certaines | Tout], « Valeurs empilées à afficher » [Total | Segments |
    Les deux] ; « Mise en forme automatique » [Auto | Compact | Complet].
  - Palette de couleurs : 27 pastilles (9 colonnes × 3 lignes), pas de texte.
- Titre / axes : « Nombre par Product → Category et Created At: Trimestre » ; axe Y « Nombre » ; axe X « Created At: Trimestre » puis
  « Product → Category » ; légende « Doohickey · Gadget · Gizmo · Widget », puis « Gadget · Gizmo · Widget · Doohickey » (après le
  glisser), puis « Q1 2026 · Q2 2026 · Q3 2026 · Q4 2026 ».
- Voix (correspondances) : « this setting / this gear button » = l'engrenage de la tuile « Barres » / l'engrenage à côté de
  « Visualisation » ; « display tab » = onglet « Affichage » ; « stacking » = « Empilement » ; « Stack or stack 100% » = « Empiler » ou
  « Empiler - 100% » ; « show the value on the data point » = « Afficher les valeurs sur les points de données » ; « data tab » =
  onglet « Données » ; « Product Category above the Created At » = « Product → Category » au-dessus de « Created At: Trimestre »
  (« Axe X »).

## Données réellement affichées (base d'exemple 0.65.6 = original décalé de +3 ans, mêmes valeurs)
- Départ : barres groupées, 4 trimestres **Q1 2026 → Q4 2026** (original Q1 → Q4 2023), axe 0-350. Par trimestre et catégorie :
  Q1 133/170/172/192, Q2 167/208/174/224, Q3 243/257/241/263, Q4 262/303/277/324 (Doohickey/Gadget/Gizmo/Widget).
- « Empiler » : axe 0-1,200 ; « Empiler - 100% » : axe 0%-100%.
- Valeurs affichées (totaux) : **667, 773, 1,004, 1,166** (identiques à l'original).
- Après le glisser de Doohickey : vert (Doohickey) en bas de chaque pile, puis orange, violet, jaune en haut (comme l'original).
- Regroupé par catégorie : **Doohickey 805, Gadget 938, Gizmo 864, Widget 1,003** (identiques à l'original) ; séries **Q1 2026 … Q4 2026**.
  La voix doit dire **2026** (l'original dit « all the quarters of 2023 »).
- Nombres au format anglais à l'écran (1,004 ; 1,200) malgré l'interface FR.

## Écarts de version / choix
- **Filtre** : « Created At est cette année » (2026 complète) au lieu de « previous year » (2023) — décision du chef d'orchestre :
  mêmes 4 trimestres, mêmes chiffres.
- Sélecteur de type 0.65 : tuiles dans un autre ordre, « AUTRES GRAPHIQUES » replié (l'original liste Pie, Number, Trend…).
- Axe X : « Created At: Trimestre » (l'original affiche « Created At ») ; « … » seulement sur la ligne de date au départ (idem original).
- Onglet « Affichage » : interrupteur « Empiler les séries » en plus ; « Valeurs empilées à afficher » [Total | Segments | Les deux] en
  plus après « Afficher les valeurs… » ; avec « Empiler - 100% » l'option « Afficher les valeurs… » reste visible (l'original la masque
  un instant).
- Palette 9 × 3 (original 8 × 3). Fermée par un clic sur la poignée de la ligne (Échap la ferme aussi mais laisse un cadre de focus bleu
  autour de la ligne : écarté).
- Couleurs automatiques des trimestres après l'inversion : violet, vert, bleu, indigo (original : indigo, turquoise, orange, jaune) —
  non forcées (storyboard).
- Curseur visible et immobile pendant les temps morts où l'original le masque (196,5-210,5 ; 212,5-215,5) ; masqué à 260,25 comme
  l'original (fin de partie sans curseur).

## Points fragiles / sélecteurs
- Interrupteur Mantine : l'`<input role=switch>` est recouvert par la piste -> `locator.click` attend 15 s puis échoue ; viser la piste
  `getByTestId('chart-settings-widget-graph.show_values').locator('.mb-mantine-Switch-track')`.
- Engrenage de la tuile : invisible tant que la tuile n'est pas survolée ; sa position est lue par `boundingBox()` (28 × 28 px en
  (262, 177)), repli : centre du rond + (32, −20).
- Glisser-déposer (dnd-kit) : fonctionne du premier coup avec `dragAt` (appui après 250 ms de survol, ~50 pas) ; cible = poignée de
  « Widget » + 8 px (séries) et poignée de « Created At » − 8 px (axe X). L'ordre obtenu est journalisé (« ordre des séries : … »).
- Le surlignage d'un texte n'est pas effacé par un clic sur un bouton radio : il faut le clic à 219,45 (et `removeAllRanges` en filet).
- URL de départ : sans `displayIsLocked: true`, Metabase 0.65 ignore `display: bar` et affiche une courbe.

## Besoin outil (à traiter de façon générique, non modifié ici)
- **`moteur.js --record` échoue avec `config.json` (viewport 1440 × 890, dpr 1,5)** : 890 × 1,5 = 1335 px, hauteur impaire ->
  `libx264 : height not divisible by 2`, rien n'est enregistré (le scénario continue sans capture). Correction générique proposée dans
  `moteur.js` : arrondir W et H de la capture au pair (`2 * Math.round(VH * DPR / 2)`), ou viewport h = 888/892. Pour l'essai de cette
  partie, la copie privée `travail/creating-bar-charts/scen_c/config.json` utilise h = 888 (mise en page identique à 2 px près en bas).

## Journaux des essais
| Essai | Mode | Résultat |
|---|---|---|
| d1-d5 | `--debug --explore` (exploration) | sélecteurs, libellés, URL de départ (`displayIsLocked`) |
| d6 | `--debug --explore` | ÉCHEC : clic sur l'interrupteur (input recouvert) -> piste visée |
| d7 | `--debug --explore` | TERMINÉ (palette fermée par Échap : cadre de focus -> clic sur la poignée) |
| d8 | `--reset` + compte neuf + `--debug --explore` | **TERMINÉ** |
| d9 | `--reset` + compte neuf + `--debug --explore` | **TERMINÉ** |
| essai 1 | `--record` (h 890) | capture impossible (hauteur impaire 1335), arrêté |
| essai 2 | `--reset` + compte neuf + `--record` sur `:93` (h 888) | TERMINÉ ; RETARD 0,54 s à 245,0 (glisser de Doohickey plus lent sous charge) ; ancre 258,75 posée avant 258,10 (redessin immédiat) -> corrigé : `at(245,0)`, survol 245,6, glisser de l'axe X 0,85 s, `at(258,5)` |
| d10 | `--reset` + compte neuf + `--debug --explore` (version finale) | **TERMINÉ** |
| d11 | `--reset` + compte neuf + `--debug --explore` (version finale) | **TERMINÉ** |
| essai 3 | `--reset` + compte neuf + `--record` sur `:93` (h 888), `essai3.mkv` 282 s | **TERMINÉ** ; RETARD max **0,64 s** (t = 245,0 ; 0,49 s à 245,25), dérive max des ancres +0,76 s (fin du glisser de Doohickey, 244,75) ; toutes les autres ≤ +0,53 s ; ancres croissantes. Images extraites (`scen_c/img3/`, planche `scen_c/sh/essai3_planche.jpg`) : pas de barre de navigateur ni de fenêtre de traduction, glissers réussis du premier coup, palette ouverte puis fermée, curseur masqué à 262 et 277,5. |

Le glisser dnd-kit est la seule action vraiment lente en prise réelle (≈ 0,7 s de plus que prévu : chaque pas de souris redessine la
liste) ; rattrapé au montage par les ancres, ne pas compenser à la main.
