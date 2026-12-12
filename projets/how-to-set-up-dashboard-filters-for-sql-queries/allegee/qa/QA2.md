# QA indépendante, 2ᵉ passe : « Relier un filtre de tableau de bord à une question SQL » (allégée, Avancé 07)

Vidéo contrôlée : `allegee/video.mp4` (1920×1080, 30 i/s, 392,5 s, habillée). Tous les instants sont en secondes dans
`video.mp4` (= sortie de `remonter.py montage.json --essai` + 2,5 s ; écart mesuré ≤ 0,08 s, par exemple fondu vers la
section observé à 303,43-303,83 pour 303,35 prévu). Images et mesures de preuve : `travail/c3/qa2/`, chemins ci-dessous
relatifs à ce dossier.

## Verdict

**Livrable après deux corrections légères, sans nouvelle voix : 0 bloquant, 2 à corriger, 6 mineurs.**

Les changements depuis la 1ʳᵉ passe sont presque tous réussis :
- l'incrustation du titre est présente dès la 1ʳᵉ image et pendant le fondu de la miniature, et sa bande ne se voit pas ;
- les greffes « Deux façons : » sont au bon niveau, sans mot coupé ;
- la coupe « sur une CTE ou une union » tombe dans un creux ;
- la respiration avant la partie nouvelle et le début de la section sont propres ;
- le résultat « Année » est bien tenu ;
- la carte « Regroupement temporel » accompagne la réplique finale.

Il reste deux défauts visibles, tous deux créés par ces changements :
- un fantôme de l'ancien titre « Deux types de variables SQL » pendant le fondu de sortie de l'incrustation ;
- le fond bleu hors de la fenêtre, visible à droite pendant 5 s, au bout du nouveau panoramique.

## Mesures et contrôles conformes

| Contrôle | Résultat |
|---|---|
| Sonie intégrée (ebur128, vidéo entière) | **−16,1 LUFS** (cible −16 ± 0,5) ; LRA 6,1 LU |
| Crête vraie | **−1,4 dBFS** (≤ −1) |
| Blancs (silencedetect −40 dB, 0,3 s) : `silences_40.txt` | les plus longs : **3,67 s** (158,98-162,65, après « Par exemple »), 3,63 s (209,87-213,49), 3,61 s (88,47-92,08), 3,49 s (26,75-30,24). **Aucun > 4 s.** Les silences 0-3,04 s (miniature) et 390,73-392,47 s (fin animée) font partie de l'habillage |
| Niveau des greffes (RMS des trames actives, −40 dB) | i1 −15,8 / **f1 intro −16,2** / i2b −15,5 dB ; récap. avant −15,5 / **f1 récap. −16,0** / après −14,6 dB ; place_alors −15,2 dB (avant −15,0, après −14,6). Écart ≤ 1,4 dB : pas de saut de niveau |
| Incrustation : 1ʳᵉ image et fondu de la miniature | « Deux façons de filtrer en SQL » est visible dans la miniature qui s'efface (2,10-2,50) puis dès 2,50 ; l'ancien titre n'apparaît jamais à l'ouverture (`a01_miniature_fondu_10ips.png`) |
| Incrustation : bande visible ? | Non. Le fond est statique (écart 0,17 niveau entre 2,6 et 16 s dans la bande). La bande (y 96-238, bords progressifs) est plus sombre de 0,5 à 1,2 niveau sur 255 que le fond au-dessus et au-dessous, ce qui est sous le seuil de perception sur ce gris clair. Elle n'apparaît qu'avec le contraste multiplié par 8 (`a02_bande_contraste_x8_12s.png`, à comparer avec l'original `a02b_orig_contraste_x8.png`) |
| Incrustation : fondu de sortie aligné ? | Oui, à l'image près : l'incrustation et le fondu vers la démo commencent tous deux à 18,50 et finissent à 18,77 (écart image à image, zone titre et zone basse). Voir cependant le point 1 |
| Greffe intro « Deux façons : » (9,32-10,07) | Elle commence 0,55 s après « …dans la requête. » (fin 8,77). Silence numérique de 0,25 s avant i2b. i2b démarre 25 ms avant l'attaque de « Le filtre » (dans le clip d'origine, rien avant 1,145 s que du bruit à −55/−68 dB) : aucun mot coupé (`b01_greffe_deux_facons_intro.png`). Cartes : « filtre de champ » à 10,6 s, 1ʳᵉ carte à ≈ 10,9 s ; « paramètre simple » à 11,96 s, 2ᵉ carte à ≈ 11,9 s |
| Greffe récap. « Deux façons : » (350,68-351,43) | Elle commence 1,4 s après « …des variables SQL. » et finit 0,8 s avant « Filtre de champ » (352,25). L'ancien « Deux types de variables. » est entièrement muet, à un résidu près (point 3) (`b02_greffe_deux_facons_recap.png`) |
| Coupe « sur une CTE ou une union » (158,96) | La coupe tombe dans le creux de −55/−58 dB entre « exemple » et « sur ». Il n'y a ni demi-syllabe, ni clic. « Place alors aux paramètres SQL simples. » commence à 162,55 (`b03_coupe_cte.png`). À l'écran, on voit la requête UNION de questions enregistrées : « par exemple : » renvoie bien à ce qu'on voit (`d01_requete_union_160_5.png`, `d02_par_exemple_158_166_2ips.png`) |
| Respiration avant la partie nouvelle | « …filtrer les questions SQL. » finit à 296,92, l'image est tenue jusqu'à 297,2, le fondu vers « Changer l'échelle de temps » va de 297,2 à 297,6, et s1 commence à 297,80 : **0,88 s** de silence, et le fondu commence après « SQL. » (`b04_respiration_297.png`, `c01_fondu_diapo_297_10ips.png`) |
| Début de la section (fondu 303,43-303,83) | Le curseur est déjà au repos (en bas à droite) sur la 1ʳᵉ image. Aucun écart image à image entre 303,83 et 305 s : plus de saut de curseur (`c02_debut_section_10ips.png`) |
| Panoramique « Connecter à » → « Valeur par défaut » | Un seul mouvement continu de 323,83 à 324,33 s, sans dézoom ni rezoom (`c03_panoramique_323_10ips.png`). Voir cependant le point 2 |
| Résultat « Année » | « Puis Année » 339,4-340,3, clic 340,7, graphique annuel en plein cadre de 341,07 à 343,27 (**≈ 2,2 s**), « En résumé » 342,6, fondu 343,27-343,6 (`c05_annee_tenue_5ips.png`, `b05_annee_enresume.png`) |
| Carte « Regroupement temporel » en fin | Fondu 378,13-378,50, juste avant « Et pour changer l'échelle de temps » (378,47). La carte est tenue jusqu'au fondu de la fin animée (391,3), « Merci d'avoir regardé ! » jusqu'à 392,5 (`c06_carte_recap_entree_10ips.png`, `c07_fin_5ips.png`) |
| Calage voix / geste, section | « Regroupement temporel » 317,2 / menu 316,3-318,9 ; « Période » 322,7 / clic 323,07 ; « Mois » 324,8 / ouverture de la liste 325,4 / choix 326,73 (point 6) ; « sauvegarde » 330,7 / clic 331,27 ; « Trimestre » 334,25 / clic 334,17 ; « Année » 339,9 / clic 340,7 |
| Texte dit (faster-whisper medium, 7 fenêtres de 35 à 59 s coupées au milieu de silences, audio en numpy via ffmpeg) : `whisper.txt`, `whisper.json` | Toutes les répliques sont présentes et dans l'ordre : i1, f1, i2b, g4, g1, g2, la voix d'origine, place_alors, g3, s1-s8, e1, f1 récap. et « À bientôt ! ». Contrôles à part des trois greffes (`whisper_greffes.txt`) |
| Libellés dits / écran | « Regroupement temporel », « Période », « Mois », « Trimestre », « Année », « Mois et année » (130-138 s, `d03_operateur_mois_annee_130_142.png`) : identiques à l'écran. Aucune affirmation de la voix n'est contredite par l'écran |
| Revue complète à 1 i/s (`p1/s00.png` à `p1/s08.png`) | Aucune régression hors des points ci-dessous |

## Défauts

### Bloquant

Aucun.

### À corriger

1. **18,53-18,73 s : fantôme de l'ancien titre « Deux types de variables SQL » pendant le fondu de sortie de
   l'incrustation.** Dans `remonter.py`, la superposition est appliquée **après** le fondu enchaîné. Pendant le fondu, on
   voit donc l'ancien titre de la carte d'origine (segments `titre`/`cartes`) avec le poids (1 − α_incrust) × (1 − x_fondu),
   soit jusqu'à 25 % au milieu du fondu. Sur 6 images environ, on lit « Deux façons de filtrer en SQL » mêlé à
   « …de variables… ». C'est justement le titre qu'on a voulu retirer.
   *Preuves :* `a04_fantome_ancien_titre_15ips.png` (18,63 et 18,70 s), `a04_fantome_ancien_titre_30ips.png`, planche
   `a03_sortie_titre_10ips.png` (18,60-18,70).
   *Correction (0 crédit) :* composer l'incrustation **avant** le fondu, et non par-dessus. Deux façons de faire :
   - Rendre un clip d'ouverture (livree 43,6 → 46,6 + gel, puis 46,6 → fin de `cartes`, avec l'overlay) et l'utiliser
     comme source des segments `titre`/`cartes`.
   - Rendre générique une option de superposition « dans le segment » appliquée au prérendu dans `remonter.py`
     (`prerendre`), et la noter dans RETEX.

   On ne peut pas corriger le défaut en réglant seulement le fondu de l'overlay : aucun réglage d'opacité n'annule le
   terme de l'ancien titre.
   Contrôle : planche à 30 i/s de 18,4 à 18,8 s, zone 480-1440 × 110-220.

2. **324,1-329,4 s : fond bleu visible à droite au bout du panoramique.** Le panoramique s'arrête sur le point fixe
   CSS x = 1508 au facteur 1,55. Le bord droit de la fenêtre arrive alors à x = 1814 px, et une bande de **106 px** du
   fond `#EEF4FC` reste visible pendant tout le zoom sur « Valeur par défaut », jusqu'au dézoom de 329,1 à 329,47. Les
   autres zooms restent dans la fenêtre. Ici, on voit le bord de la fenêtre et le fond, ce qui fait un cadrage raté.
   *Preuves :* `c04_pan_bord_droit_325_6.png` (pleine résolution) ; mesure colonne x 1880-1919 à 5 i/s : fond bleu de
   324,1 à 329,4, blanc pendant le zoom précédent (321,1-323,9).
   *Correction (0 crédit) :* dans `regroupement/config.json`, passer le `pan` de `[20.3, 20.95, 1508, 560]` à environ
   `[20.3, 20.95, 1290, 560]`. Le calcul : fenêtre 1518 px pour 1700 px CSS, marge 201 px ; le bord droit atteint
   1920 px si le point fixe est ≤ 1290 CSS. Le panneau entier et la liste des valeurs restent visibles, et le contenu se
   décale d'environ 107 px vers la droite. Ensuite, refaire le rendu de `section.mp4` puis le remontage, et vérifier
   une image à 325,6 s.

### Mineur

3. **351,92-351,98 s : résidu de « variables » après la greffe « Deux façons : » du récapitulatif.** La plage muette
   s'arrête à 364,37 (source). La fin de « variables » continue jusqu'à 364,39-364,40. Il reste donc 30 ms à
   −48/−55 dB RMS (crête **−43 dBFS**), qui commencent sèchement, 0,5 s après « façons » et en plein silence. Cela peut
   s'entendre comme un petit « s » ou un tic.
   *Preuves :* `b06_residu_variables_351_9.png`, `b02_greffe_deux_facons_recap.png` ; enveloppe à 5 ms de la source
   (silence numérique de 364,40 à 364,70).
   *Correction :* dans `monter.py`, borne de fin du `muet` du récapitulatif `364.37` → `364.45`.

4. **9,32 et 350,68 s : « Deux façons : » peut s'entendre « De façon ».** Le clip f1 est court (0,75 s) et son « Deux »
   est bref. Whisper medium entend « De façon » dans 2 passes sur 4 : à 9,46 (transcription isolée de 2,6-19 s) et à
   350,83 (fenêtre 293-352). Les deux autres passes donnent « Deux façons ». À l'ouverture, le titre incrusté lève le
   doute. Au récapitulatif, rien à l'écran ne le soutient : seul le titre « Relier des variables SQL… » est visible.
   *Preuves :* `whisper.txt` (350,83 « De façon »), `whisper_greffes.txt`.
   *Correction (facultative, 0 crédit) :* ralentir f1 d'environ 8 % (`atempo=0.92`) pour les deux poses, puis
   revérifier avec Whisper. Sinon, laisser tel quel.

5. **158,96-162,55 s : « Par exemple, » suspendu, puis 3,67 s sans voix (le plus long blanc de la vidéo).** Dans la voix
   d'origine, « exemple » était lié à « sur » (45 ms d'écart), donc l'intonation reste montante. Whisper transcrit
   « Par exemple, ». À l'écran, la requête UNION se tape pendant le silence, donc le sens se comprend et la limite de
   4 s est tenue.
   *Preuves :* `b03_coupe_cte.png`, `d02_par_exemple_158_166_2ips.png`.
   *Correction (facultative) :* écouter le passage. Si la phrase sonne inachevée, avancer encore `place_alors` de
   0,4 s (t = 207,82 − 0,8 − début de `demo3`). Le blanc passerait à ≈ 3,3 s.

6. **324,8-326,7 s : « Mois » est choisi 1,5 s après le mot.** « Je lui donne Mois » : le mot est dit à 324,8-325,2, la
   liste s'ouvre à 325,4 et « Mois » est cliqué à 326,73, sur « défaut ». C'est lisible et le libellé est identique à
   l'écran. Aucune action requise, sauf si la section est refilmée.
   *Preuve :* `c03_panoramique_323_10ips.png` et écarts image à image dans ce rapport.

7. **2,5-10,9 s : titre seul tenu 8,4 s (point 6 de la 1ʳᵉ passe, inchangé).** Le titre est maintenant juste
   (« Deux façons de filtrer en SQL »), mais il reste seul jusqu'à l'apparition de la 1ʳᵉ carte (≈ 10,9 s).
   *Preuve :* `p1/s00.png`. Facultatif.

8. **343,6-345,8 s : fond vide au début du récapitulatif (point 9 de la 1ʳᵉ passe, hérité de la vidéo livrée).**
   *Preuve :* `p1/s07.png` (344-345 s). Aucune action requise.

## Suivi des points de la 1ʳᵉ passe

| Point de la 1ʳᵉ passe | État |
|---|---|
| 1. Pas de respiration à 297 s | Corrigé : 0,88 s, et le fondu commence après « SQL. » |
| 2. Réplique e1 sur une image qui ne la montre pas | Corrigé : carte « Regroupement temporel » de 378,1 s à la fin |
| 3. Saut du curseur au début de la section | Corrigé |
| 4. Périmètre (création des questions SQL conservée) | Non traité dans ce lot. Reste à arbitrer par l'orchestrateur ; pas de nouvel élément |
| 5. Zoom « aller-retour » | Corrigé par le panoramique. Il crée le point 2 |
| 6. Titre figé | Voir point 7 |
| 8. Résultat « Année » trop court | Corrigé (≈ 2,2 s) |
| 9 à 13 | Inchangés, sans action |
