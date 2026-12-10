# QA : section « types de jointure » de « 05 - Comprendre ce qu'est une jointure »

Vidéo contrôlée : `travail/tj/final3.mp4` (338,93 s). Référence : la version livrée
`videos_fr_entreprise/2-intermediaire/05 - Comprendre ce qu'est une jointure - de RECHERCHEX à la base de données.mp4` (210,50 s).
Méthode : planches à 2 i/s de 165 s à la fin (`planches/p_01…p_12.png`), plein cadre et relevés à 10 puis 30 i/s sur
chaque passage douteux, PSNR image par image contre la version livrée, différence des signaux audio, Whisper `small` fr
(de 160 s à la fin, nouvelle et ancienne version), ebur128 global et par réplique, `vitesse_curseur.py` (267-317 s),
`glossaire.py verifier`. Les instants sont ceux de `final3.mp4`.

## Verdict : **à corriger** (corrections légères, sans nouvelle prise ni nouvelle voix)

Le fond est bon : texte dit = script (transition + p01-p20, aucun mot coupé), chiffres et libellés justes et
vérifiés à l'image, pédagogie correcte, parties communes inchangées, niveau sonore conforme, format conforme.
Trois défauts **majeurs** contredisent la demande explicite (« raccords invisibles », « gestes lents », chiffres
justes à l'écran) : un plan déjà vu qui ressurgit 0,37 s à 316,77 s, des badges « N lignes » périmés à côté d'un
tableau qui en montre un autre nombre, et deux trajets de curseur dans le menu de 0,2 à 0,33 s. Tous se corrigent au
montage ou dans `anim/types.html` (badge), puis nouveau rendu.

## Constats

### Majeurs

**M1. Le plan « Quelle jointure choisir ? » réapparaît 0,37 s entre Metabase et le plan RECHERCHEX** : 316,77 → 317,13 s
- Fin de la démo Metabase à 316,73 s, puis 316,77-316,83 s : carte « Quelle jointure choisir ? » pleine (déjà quittée à
  267,70 s), puis fondu enchaîné vers le tableau « Totaux des commandes » jusqu'à ≈ 317,13 s. Raccord très visible.
- Preuve : `zoom30_316.6.png` (30 i/s), `images/f_316.8_plan_choisir_reapparait.png`, planche `planches/p_11.png` (317,0).
- Cause probable : le second clip d'animation (`motion2`) commence sur l'état final du premier (ou un fondu « depuis la
  scène précédente » de `types.html`).
- Correction : faire démarrer le plan RECHERCHEX sur un fond vide (ou sur son propre premier état) ; couper la tête
  de `motion2` (≈ 0,4 s) ou remplacer le fondu par un fondu depuis la dernière image Metabase. La voix p20 commence à
  317,5 s : il reste de la marge.

**M2. Badge « N lignes » en retard sur le tableau et sur le type affiché** : 222,2-226,0 ; 229,1-241,5 ; 243,2-248,0 s
- « Jointure externe droite » s'affiche à 229,1 s avec « 10 lignes » ; le tableau résultat passe à 13 lignes entre
  235,0 et 237,0 s, mais le badge reste « 10 lignes » jusqu'à 241,5 s (≈ 4,5 s de contradiction tableau 13 lignes /
  badge 10). Même chose pour la complète : « 13 lignes » jusqu'à 248,0 s alors que la 14ᵉ ligne (commande 11) est là
  dès ≈ 246,5 s, et l'étiquette dit « Jointure externe complète » dès 243,6 s. Pour l'interne, « 11 lignes » reste
  4 s à côté de « Jointure interne » (le tableau, lui, a encore 11 lignes jusqu'à 225,5 s).
- Preuve : `images/f_238.0.png` (droite, 13 lignes visibles, badge « 10 lignes »), planches `p_05.png`, `p_06.png`.
- Correction (`anim/types.html`) : masquer le badge (fondu sortant) au changement de type, et le réafficher avec le
  nouveau nombre à l'instant où la voix le dit (« 10 lignes » 226,0 ; « 13 lignes » 241,6 ; « 14 lignes » 247,9 s),
  ce qui est déjà l'instant d'apparition actuel.

**M3. Trajets de curseur trop rapides dans le menu « Changer le type de jointure »** (règle 7, demande « trajets ≥ 0,6 s »)
- 1ʳᵉ ouverture : le curseur quitte l'icône à 290,47 s et atteint « Jointure externe complète » à 290,80 s :
  0,33 s en traversant « gauche », « droite », « interne », dont la surbrillance clignote 2 images chacune.
  Retour « complète » → « interne » : 293,03-293,37 s (0,33 s, une ligne, acceptable), arrêt 0,53 s, clic 293,90 s.
- 2ᵉ ouverture : icône → « Jointure externe droite » 306,50-306,70 s : **0,20 s**, en survolant « gauche » ;
  arrêt 0,65 s, clic ≈ 307,35 s.
- Preuve : `geste30_290.35.png`, `geste30_292.85.png`, `geste30_293.45.png`, `geste30_306.25.png`,
  `geste_menu1_289.8-294.png`, `geste_menu2_304.4-308.6.png`. (`vitesse_curseur.py` ne trouve pas le curseur agrandi
  sur le menu bleu : relevé à l'œil, image par image.)
- Correction : ralenti (images répétées) ou trajet recomposé de 0,6-0,8 s sur ces deux entrées ; le fond change avec
  le survol, donc ralenti plutôt que trajet à fond figé (RETEX, règle 7). Les arrêts avant clic sont bons.

### Mineurs

**m1. Infobulles parasites en passant sur le bouton « Produits »** : 284,90-285,20 s et 304,10-304,35 s
- « Ctrl+clic pour ouvrir dans un nouvel onglet » (et « Choisir des colonnes » en fondu à 284,9 s) apparaissent
  juste avant l'infobulle utile « Changer le type de jointure », pendant que la voix dit « l'icône entre les deux tables ».
- Preuve : `geste_284.3.png`, `geste_302-305.png`.
- Correction : arriver sur l'icône par le bas (sous la rangée de boutons) au lieu de longer « Produits ».

**m2. Trajets longs un peu rapides** (marques de `vitesse_curseur.py`)
- 283,8-284,8 s : 1 064 px en 1,0 s (pointe 1 970 px/s), RAPIDE ; 302,9-303,9 s : 1 067 px en 1,0 s, RAPIDE ;
  308,1-308,6 s : 371 px en 0,5 s vers « Visualiser », TRAVERSÉE. Arrêts avant clic corrects (« Visualiser » :
  272,37 → 273,07 s et 308,66 → 309,30 s).
- Correction : 1,3 à 1,5 s pour les deux grands trajets, 0,7 s pour le dernier.

**m3. Zooms brusques, avec un fort flou de mouvement** :
entrée 277,30-277,65 s ; 286,97-287,37 s ; 304,90-305,20 s ; 311,00-311,35 s ; sortie 293,93-294,20 s ;
307,37-307,63 s (0,27 s). La sortie de zoom de la 1ʳᵉ partie (183,6-184,4 s) dure ≈ 0,8 s.
- Preuve : `zoom30_276.9.png`, `zoom30_286.7.png`, `zoom30_307.25.png`, `zoom30_310.6.png`.
- Cadrage correct : rien de coupé, menu et lignes lisibles (`images/f_278.5.png`, `f_289.0.png`, `f_313.5.png`).
- Correction : transitions de 0,6-0,8 s, comme dans la 1ʳᵉ partie.

**m4. Étiquettes du diagramme de Venn superposées pendant les fondus** : 229,13-229,40 s (interne → droite),
243,27-243,63 s (droite → complète), même procédé à ≈ 222,2 s. Les deux libellés, de longueurs différentes, se
chevauchent et forment un texte illisible pendant ≈ 0,3 s. Preuve : `venn30_228.7.png`, `venn30_242.9.png`.
Correction : sortie de l'ancien libellé puis entrée du nouveau (fondu séquentiel), ou fondu plus court.

**m5. Le diagramme « Jointure externe gauche » apparaît par-dessus le bas du tableau Commandes** : 209,1-209,4 s, avant
que les tableaux ne remontent. Preuve : `motion_208.8.png`. Correction : faire apparaître le diagramme après la
remontée des tableaux (≈ 209,6 s).

**m6. Réplique p08 plus faible** : 235,0-242,5 s à −18,2 LUFS, contre −15,3 à −17,2 pour les autres (section −16,5 ;
démo −16,0). Écart audible de ≈ 2 LU. Correction : +1,5 dB sur le clip p08.

**m7. Fin de l'écran SQL** : la surbrillance de la ligne `LEFT JOIN` s'éteint à 178,5 s, juste avant « C'est une
jointure externe gauche » (178,94-182,80 s), puis 2,56 s de silence (191,18 → 193,74 s) sur l'écran figé avant la coupe
franche vers l'animation (193,70 → 193,73 s, fond gris vide puis tableaux en fondu jusqu'à 194,07 s). Rien de
cassé, mais garder la surbrillance jusqu'à ≈ 182,8 s et réduire le blanc à ≈ 1,2 s rendraient la transition plus vivante.

**m8. Carte « Quelle jointure choisir ? »** (249,5-267,7 s) : « Tout, pour comparer les deux / tables » se coupe avec
un mot orphelin ; la pastille « par défaut » flotte loin à droite de `LEFT JOIN`. Preuve : `images/f_265.0.png`.
Correction : réduire le corps ou élargir la colonne ; coller « par défaut » au badge `LEFT JOIN`.

**m9. Coupe franche entre le plan RECHERCHEX et le récapitulatif** : 322,93 → 322,97 s, même fond gris : le tableau et
le diagramme disparaissent d'une image à l'autre. Le récapitulatif est bien celui d'origine (voir Conformités).
Preuve : `raccord_323.0.png`. Correction facultative : fondu de 0,3 s.

**m10. Résultat de la jointure interne non zoomé** (296,5-301,4 s) : lisible en plein cadre (`images/f_298.0.png`,
« Affichage de 10 lignes » visible), mais la demande prévoyait un zoom sur les lignes concernées. Facultatif : zoom
sur les dernières lignes (commande 10, sans commande 11), comme à 277,6 s pour la jointure gauche.

**m11. Livraison et documentation**
- `videos_fr_entreprise/PLAYLISTS.md` et `playlists.json` : durée 3:30 → **5:39**, total Intermédiaire 76:01 →
  **78:09**, total général 215:37 → 217:45 ; la description peut citer les types de jointure.
- `glossaire.py verifier script_fr.json storyboard.json --ecran travail/tj/ecran` sort « 3 bloquants » (code retour 0) :
  ce sont des faux positifs, car les fenêtres du storyboard sont décalées d'une réplique (« Jointure externe
  complète » est dans p12, « Jointure interne » dans p16, « Jointure externe droite » dans p18, et tous sont à l'écran).
  À noter dans le dossier, ou relancer avec des fenêtres réalignées, pour que le contrôle « 0 bloquant » soit traçable.

## Conformités vérifiées (mesures)

- **Format** : 1920×1080, 30 i/s, h264 + AAC 48 kHz stéréo ; image 338,933 s, son 338,922 s (écart 11 ms).
- **Parties communes inchangées** : PSNR image par image contre la version livrée de 0 à 193,6 s : ≥ 61 dB partout
  sauf 183,73-185,77 s (sortie de zoom de l'écran SQL avancée d'environ 1 s, avec la réplique « Comme avec
  RECHERCHEX… », elle-même avancée de 0,80 s : cohérent). Fin : 323,00-338,93 s = ancienne 194,567-210,50 s
  (≥ 70 dB, logo de fin identique) ; voix du récapitulatif recalée à +0,12 s seulement. Miniature 0-2,5 s identique.
  Son 0-178 s : différence résiduelle −54 dB RMS (simple réencodage).
- **Voix = script** : Whisper restitue la transition et p01-p20 mot pour mot (« recherche X » = RECHERCHEX) ;
  aucune coupure de mot ni aucun clic aux raccords 178,6, 183,6, 193,7, 267,7, 317,0 et 323,0 s (silence numérique
  autour, pas de saut d'échantillon).
- **Niveau** : −16,3 LUFS intégré (version livrée −16,3), crête vraie −2,3 dBFS ; par passage −16,4 (0-178,6 s),
  −16,5 (animation), −16,0 (démo), −16,3 (RECHERCHEX), −16,4 (récapitulatif).
- **Synchronisation image/voix** : chaque mise en évidence de l'animation tombe à ±0,5 s de sa parole (« 11 lignes »
  220,5 / 219,7 ; « 10 lignes » 226,0 / 226,0 ; « 13 lignes » 241,5 / 241,6 ; « 14 lignes » 248,0 / 247,9 ;
  lignes de la carte de choix 252,5, 257,0, 260,0, 263,5 s, chacune sur sa parole).
- **Chiffres et données** : tableaux animés = données Metabase (commandes 1-10 : produits 4, 7, 5, 6, 8, 7, 4, 5, 9, 2 ;
  quantités et prix identiques à l'écran SQL de la 1ʳᵉ partie ; commande 11 : produit 11, quantité 4). Metabase
  affiche « Affichage de 11 lignes » (gauche, commande 11 en dernier, Total / Nom / Prix vides), « 10 lignes »
  (interne, plus de commande 11), « 13 lignes » (droite : Rustic Paper Wallet 29,46, Synergistic Granite Chair 35,39,
  Mediocre Wooden Table 31,79 sans commande ni total, commande 11 absente). Complète : 14 lignes dans l'animation.
  Le tableau « Totaux des commandes » du plan RECHERCHEX reprend les coûts et totaux de la 1ʳᵉ partie, et la ligne 11
  à #N/A.
- **Cohérence avec la 1ʳᵉ partie** : tableurs et écran SQL à 10 commandes ; la commande 11 est introduite comme un ajout
  (« Ajoutons une onzième commande… », puis « Dans Metabase, nous avons ajouté la même commande 11 »). Même habillage
  (fond gris, tableaux, titres blancs, diagrammes bleu / saumon).
- **Pédagogie** : définitions justes ; « le type par défaut » est vrai pour Metabase (jointure externe gauche) ;
  « RECHERCHEX se comporte comme une jointure externe gauche » est présenté avec « Au fond » et le signe ≈, et illustré
  par le #N/A de la commande 11 (rapprochement acceptable : RECHERCHEX ne renvoie que la première correspondance).
- **Libellés** : « Changer le type de jointure », « Jointure externe gauche / droite / interne / complète »,
  « Visualiser », « Éditeur » : cités tels qu'à l'écran (Metabase 0.65.6.1 en français).
- **Menus** : 1ᵉʳ menu ouvert 287,4-293,9 s (6,5 s, temps de lecture largement suffisant) ; 2ᵉ ouvert 305,2-307,4 s
  (2,2 s, déjà vu). Arrêts avant clic : 0,53 s (« Jointure interne »), 0,65 s (« Jointure externe droite »), 0,70 s et
  0,64 s (« Visualiser »).
- **Lisibilité de l'animation en 1080p** : textes des tableaux ≈ 20-24 px, titres et badges grands, sans faute
  d'orthographe (`images/f_202.5.png`, `f_220.6.png`, `f_248.2.png`, `f_265.0.png`, `f_320.5.png`). La dernière ligne
  du tableau de la jointure complète arrive à 23 px du bord bas (lisible, mais au ras du cadre).

## Fichiers de preuve (dans ce dossier)
- `planches/p_01…p_12.png` : 2 i/s de 165 s à la fin ; `planches/ancien_188-fin_*.png` : fin de l'ancienne version ;
  `planches/debut_0-165.png` : vue d'ensemble de la 1ʳᵉ partie.
- `images/f_*.png` : images plein cadre aux instants cités.
- `raccord_193.7.png`, `raccord_323.0.png`, `raccord_267.6.png`, `raccord_ancien_193.9.png` : raccords à 30 i/s.
- `zoom_183-186_ancien_vs_nouveau.png` : seule zone de la partie commune qui diffère.
- `geste*.png`, `clic30_*.png`, `zoom30_*.png`, `venn30_*.png`, `motion_208.8.png` : relevés de gestes, zooms et fondus.
