# QA passe 2 : `travail/tj/final4.mp4` (337,60 s)

Même méthode qu'en passe 1 (`QA.md`) : planches à 2 i/s de 163 s à la fin (`passe2/planches/p_01…p_12.png`), relevés à
10 et 30 i/s sur chaque correction, PSNR image par image contre la version livrée, Whisper `small` fr de 160 s à la fin,
ebur128 global et par réplique, `vitesse_curseur.py` (266,4-315,4 s), détection de mouvement continu (zooms),
`glossaire.py verifier`. Les instants sont ceux de `final4.mp4`.

## Verdict : **livrable avec réserves**

Les trois défauts majeurs de la passe 1 sont corrigés. Le contrôle n'a trouvé aucune régression de raccord, de son ou
de synchronisation. Il reste seulement des réserves mineures sur la vitesse de deux ou trois gestes de curseur.

## Vérification des corrections annoncées

| Point | Résultat | Mesure / preuve |
|---|---|---|
| Silence avant la section raccourci | **OK** | Fin de « …à la suite. » 191,18 s ; coupe SQL → fond gris 192,40 s ; « Mais si… » 192,42 s (blanc de 1,24 s au lieu de 2,56 s). Les tableaux apparaissent en fondu de 192,43 à 192,67 s. `passe2/r_192.4.png` |
| M1 : la carte « Quelle jointure choisir ? » ne réapparaît plus | **OK** | Dernière image Metabase 315,40 s, fond gris vide à 315,43 s, puis « Totaux des commandes » en fondu (315,50-315,80 s). La carte n'apparaît plus. `passe2/r_315.4.png` |
| M2 : badge « N lignes » | **OK** | Un seul badge à la fois, toujours égal au nombre de lignes du tableau affiché. « 11 lignes » 219,5 s (voix 219,4), « 10 lignes » 225,0 s (voix « dix lignes » 224,7), « 13 lignes » 240,5 s (voix 240,3), « 14 lignes » 246,5 s (voix 246,6). Chaque badge disparaît avec son type : 220,5→221,0, 227,5→228,0 et 241,5→242,0 s. `passe2/badges_4.png`, `passe2/images/f_246.7.png` |
| M3 : trajets dans le menu | **En partie** | Le défaut passe 1 était de 0,33 s et 0,20 s. Cette fois, menu 1 : de l'icône à « Jointure externe complète » en 0,63 s (288,70 → 289,33 s), retour vers « Jointure interne » (une ligne) 291,6 → 291,7 s, arrêt de 1,1 s, clic à 292,80 s. Menu 2 : de l'icône à « Jointure externe droite » en **0,45 s** (304,75 → 305,20 s), arrêt de 1,0 s, clic à 306,23 s. Les 1,2 à 1,4 s annoncés ne sont pas atteints, et le menu 2 reste sous les 0,6 s demandés (voir r1). `passe2/g30_288.55.png`, `g30_291.45.png`, `g30_292.6.png`, `g30_304.6.png`, `g30_305.9.png` |
| Arrêt avant clic | **OK** | Les durées entre l'arrivée et l'enfoncement (bouton foncé) sont les suivantes. « Visualiser » : 271,03 → 271,73 s, 294,00 → 294,66 s, 307,37 → 308,00 s. Icône de type : arrivée 284,60 s, ouverture ≈ 286,2 s ; arrivée 303,40 s, ouverture ≈ 304,1 s. Menus : 1,1 s et 1,0 s. `passe2/clics_visualiser.png`, `passe2/infobulles.png` |
| Plus de survol parasite de « Produits » | **OK** | Aucune infobulle « Ctrl+clic… » ni « Choisir des colonnes ». La main touche le bord de « Produits » pendant ≈ 0,1 s (284,5 s, 303,3 s), avant d'aller sur l'icône, sans aucun effet à l'écran. `passe2/infobulles.png` |
| Zooms ≈ 0,8 s | **OK** | Mouvement visible (assouplissement compris) : 275,57-276,20 ; 279,47-280,03 ; 285,63-286,27 ; 292,70-293,30 ; 295,67-296,23 ; 298,47-299,03 ; 304,00-304,60 ; 306,13-306,73 ; 309,33-310,03 s, soit 0,60 à 0,73 s chacun. En passe 1 c'était 0,27 à 0,4 s. |
| Nouveau zoom sur le résultat de la jointure interne | **OK** | 295,67-298,47 s, cadrage complet : en-têtes, les 10 lignes, pas de commande 11. `passe2/images/f_297.0.png`, `passe2/zooms_resultats.png` |
| Fondus des cartes de type sans chevauchement | **OK** | Fondu sortant puis fondu entrant, sans aucune image où les deux libellés se superposent : 220,9-221,2 ; 227,8-228,3 ; 242,0-242,4 s. `passe2/venn_fondus.png` |
| Carte gauche après la réduction des feuilles | **OK** | Tableaux réduits à 208,0 s, diagramme « Jointure externe gauche » à 208,5 s, sans recouvrement. `passe2/planches/p_04.png` |
| Carte de choix remise en page | **OK** | « Tout, pour comparer les deux tables » tient sur une ligne, et « par défaut » est juste à côté de `LEFT JOIN`. `passe2/images/f_265.0.png` |
| Sonie des répliques (p08) | **OK** | p01-p20 : de −15,5 à −16,8 LUFS (p08 : −16,8, contre −18,2 avant). Global −16,4 LUFS, crête vraie −2,2 dBFS. Par passage : début −16,4, animation −16,4, démo −16,3, RECHERCHEX −15,9, récapitulatif −16,3. |
| Storyboard réaligné, glossaire | **OK** | `glossaire.py verifier script_fr.json storyboard.json --ecran travail/tj/ecran` donne **0 bloquant**. Chaque terme officiel prononcé figure tel quel dans sa réplique, et chaque libellé cité entre « » est visible à l'écran. |

## Recherche de régressions

- **Format** : 1920×1080, 30 i/s ; image 337,600 s = son 337,600 s.
- **Partie commune** : PSNR ≥ 61 dB contre la version livrée de 0 à 192,4 s, sauf 183,80-185,73 s. Cette sortie de zoom
  de l'écran SQL est avancée en même temps que sa réplique, comme déjà accepté en passe 1. Son 0-178 s : différence
  −54,7 dB RMS (réencodage seul).
- **Fin** : dernière image RECHERCHEX 321,60 s, récapitulatif à partir de 321,63 s, identique à la version livrée
  (≥ 70 dB, décalage 127,10 s). La voix « Une base brille… » commence à 321,68 s et reste calée à +0,12 s comme
  avant. Le logo de fin (334,4-337,6 s) est identique.
- **Raccords sonores** : silence numérique et aucun saut d'échantillon à 178,6, 183,6, 192,4, 266,37 et 315,43 s.
  Démarrage propre de la voix à 321,6 s.
- **Voix** : Whisper retrouve la transition et p01-p20 mot pour mot, sans coupure. Les blancs les plus longs
  dans la section font 1,24 s (314,48 → 315,72 s) et 1,72 s (319,80 → 321,52 s, déjà présent avant).
- **Synchronisation voix / animation** : « Produit 11 introuvable » à 201,0 s (voix « n'existe pas » 200,8-201,5),
  produits jamais commandés surlignés à 203,5-205,0 s (voix 203,2-206,9), cartes de type à ±0,4 s de leur nom,
  lignes de la carte de choix à 251,0, 255,5, 258,5 et 262,0 s (voix 251,0, 255,3, 258,6, 261,7). Démo : la voix
  « y compris l'externe complète » (289,0-290,4 s) tombe sur le survol de « complète » (289,3-291,6 s), et « on choisit
  Jointure externe droite » (304,0-306,2 s) sur le survol de « droite » (305,2-306,2 s).
- **Données** : 11, 10, 13 et 14 lignes, à la fois dans l'animation et dans le pied de page Metabase. Les produits 1, 3
  et 10 sont bien sans commande, et la commande 11 bien sans produit.
- **Fiches** : `PLAYLISTS.md` est à jour (5:38 ; Intermédiaire 78:08 ; total 217:45, arrondi de la somme des secondes).

## Constats restants

**r1. Trajet trop court dans le 2ᵉ menu** : 304,75-305,20 s (0,45 s, de l'icône à « Jointure externe droite » en
passant sur « gauche »). Gravité : **mineur**. Le geste est continu et lisible (≈ 440 px/s en sortie, chaque ligne
surlignée au moins 0,1 s), mais il reste sous les 0,6 s demandés, et les deux menus sont loin des 1,2-1,4 s annoncés
(menu 1 : 0,63 s). Correction : ralenti ×1,5 sur 304,75-305,20 s, ou nouvelle prise avec la durée de trajet minimale
réellement appliquée dans les menus.

**r2. Trajets de curseur encore au-dessus de la cible de 700 px/s** (gravité **mineur**), selon `vitesse_curseur.py` :
- 270,4-271,0 s : 580 px en 0,6 s (967 px/s), vers « Visualiser » ;
- 306,9-307,3 s : 355 px en 0,4 s, marqué TRAVERSÉE, vers « Visualiser » juste après la sortie de zoom ;
- 280,0-281,4 s (880 px/s), 282,7-284,0 s (861 px/s), 298,4-300,6 s (770 px/s), 301,5-302,8 s (859 px/s).

Aucun n'est marqué RAPIDE (seuil 1 000 px/s). Correction facultative : porter le trajet de 306,9 s à 0,7 s.

**r3. Passage de la carte de choix à Metabase en coupe franche** : 266,33 → 266,37 s, la voix « Dans Metabase » partant
à 266,42 s. La carte ne s'efface pas en fondu. C'était déjà le cas en passe 1, et la coupe sur la voix se tient.
Gravité : **mineur** (facultatif : fondu de 0,3 s).

**r4. Détails d'image** (gravité **mineur**) :
- La main est coupée par le bord bas pendant le zoom sur la jointure interne (296,3-298,4 s, y ≈ 1 060 px).
- La dernière ligne du tableau de la jointure complète est à 23 px du bord bas (242-248 s).

**Assumés, non comptés** : coupe franche RECHERCHEX → récapitulatif (321,63 s), écran réel « On fait de la
science… » (≈ 308,0 s), surbrillance `LEFT JOIN` éteinte à 178,5 s (m7 de la passe 1).

## Fichiers de preuve
Dans `passe2/` : `planches/p_01…p_12.png`, `images/f_*.png`, `r_*.png` (raccords à 30 i/s), `g30_*.png` (menus à
30 i/s), `menu1_286-292.png`, `menu2_302.6-306.8.png`, `clics_visualiser.png`, `clic_edit_*.png`, `infobulles.png`,
`venn_fondus.png`, `badges_4.png`, `zooms_resultats.png`, `zooms_15ips.png`.
