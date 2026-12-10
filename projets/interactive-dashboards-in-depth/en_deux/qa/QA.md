# QA indépendante : vidéos 16 et 17 (« Tableaux de bord interactifs » coupée en deux)

Date : 10/12/2026. Contrôleur : sous-agent QA (Opus 5.5). Aucun fichier du dépôt n'a été modifié, tout est dans `travail/en_deux/qa/`.

- **V1** = `16 - Explorer et filtrer un tableau de bord Metabase - clic et filtres liés.mp4` (329,2 s)
- **V2** = `17 - Naviguer entre tableaux de bord Metabase - de la liste à la fiche.mp4` (174,3 s)

Tous les instants sont donnés **dans la vidéo habillée** (= sortie de `remonter.py` + 2,5 s). Les instants « source » renvoient à `travail/en_deux/livree.mp4`.

## Méthode et pièces
- Transcription Whisper **medium** mot à mot des deux vidéos finales : `V1_medium.txt/.json`, `V2_medium.txt/.json`.
- Niveau de parole et centroïde spectral par réplique : `V1_niveaux.txt`, `V2_niveaux.txt`. Écart maximal −7,5 à −15 dB, sans saut entre voix d'origine et répliques nouvelles. Pas de rupture de timbre mesurable.
- `silencedetect` −45 dB / 0,25 s : `V1_silences.txt`, `V2_silences.txt`.
- Différence image à image (192×108, chaque image) : `V1_diffs.npy`, `V2_diffs.npy`.
- Planches ±3 s autour de **chaque** jonction : `planches/V1_*.png` et `planches/V2_*.png` (nommées par instant et par jonction), plus des planches fines à 0,1 s ou 1/15 s où il fallait regarder de près.
- Profils d'énergie à 10 ms puis à 5 ms sur chaque point de coupe de la source, sur les bords de chaque clip et sur la vidéo finale. Recherche systématique de transitoires isolés dans les silences.
- Sonie : `ffmpeg ebur128`.

## Résumé
| | BLOQUANT | À CORRIGER | MINEUR |
|---|---|---|---|
| V1 | 0 | 3 (A1, A2, A3) | 9 |
| V2 | 0 | 2 (A2, A4) | 7 |

Sonie conforme : V1 −16,1 LUFS, V2 −16,0 LUFS. Fin conforme : la carte de fin arrive 0,5 à 0,8 s après la dernière parole (V1 : parole jusqu'à 327,54 s, carte à 328,0-328,3 s ; V2 : 172,61 s puis 173,1-173,4 s).
Numérotation cohérente partout. V1 : voix « Première / Deuxième / Troisième fonction » et « Pour finir, un bonus », images « FONCTION 1/2/3 » et « BONUS », fil 1-2-3-+. V2 : voix « Première / Deuxième étape », images « ÉTAPE 1/2 », fil 1-2.
Aucun reste d'ancienne diapositive en entrée ni en sortie de démo (planches `V1_entrees_demo_fines.png`, `V2_entrees_demo_fines.png`, images figées vérifiées). Plus aucune mention de « Claire », ni de « Quatrième / Cinquième / Sixième fonction ».

---

## BLOQUANT
Aucun.

---

## À CORRIGER

### A1. V1, 182,4-183,4 s : le curseur se téléporte deux fois pendant la phrase nouvelle sur la carte des États
- **Constat** : la voix dit « J'ai réglé la carte des États de la même façon… ». Le curseur, posé sur la ligne « Incredible Aluminum Knife » de « Meilleurs produits », saute **en une image** sur le Texas (182,5 → 182,6 s), où l'infobulle « Texas » apparaît. Il revient d'un coup sur la même ligne de la liste (183,1 → 183,2 s), alors que l'infobulle du Texas reste affichée une fraction de seconde. Le défaut se voit tout de suite, et il tombe pile sur la phrase qui parle de la carte. Il est **hérité** de la source (`livree.mp4` 189,117 → 189,183 s puis 189,717 → 189,783 s) mais, dans l'ancienne vidéo, ce passage n'était pas commenté de la même façon.
- **Preuve** : `planches/V1_etats_curseur.png` (bas de l'écran, toutes les 0,2 s), `planches/livree_188.9_curseur.png` (source, toutes les 1/15 s), `planches/V1_etats_detail.png`.
- **Correction (sans synthèse)** : couper l'aller-retour en découpant `d2etats16` en deux segments. Des deux côtés de la coupe, le curseur est exactement au même endroit, sur la même ligne de la liste :
  `{"id":"d2etats16a","source":"travail/en_deux/livree.mp4","debut":187.0,"fin":189.10,"son":false,"fondu":0.3}` puis
  `{"id":"d2etats16b","source":"travail/en_deux/livree.mp4","debut":189.95,"fin":193.6,"son":false,"fondu":0,"geler_apres":0.5}`.
  On garde `n_v1_etats.wav` sur `d2etats16a` à t = 0,4. La réplique dure 5,68 s et les deux segments 5,75 s + 0,5 s de gel : elle tient. Partir de 189,95 évite la fin du fondu de l'infobulle (visible jusqu'à 189,92).

### A2. V1, 268,29 s et V2, 106,90 s : clic audible dans le silence, juste après une réplique nouvelle
- **Constat** : un transitoire de 10 à 15 ms (crête −29 dB RMS sur 5 ms dans V1, −34 dB dans V2) se détache d'un fond à −82 dB, puis de silence numérique. Il se trouve dans le blanc qui suit « Pour finir, un bonus : » (V1) et « Deuxième étape : » (V2). C'est la dernière image d'échantillons des clips ElevenLabs, sans doute un début d'inspiration coupé net. Ce sont les **deux seuls** transitoires isolés trouvés dans les deux vidéos.
- **Preuve** : `n_v1_bonus.wav`, profil des 5 dernières ms : −92, −87, −74, −59, −33 dB, crête 0,09. `n_v2_etape2.wav` : −84, −65, −51, −39 dB. Vidéo finale, profil à 5 ms : V1 268,280 = −55, 268,285 = −29, 268,295 = −112 ; V2 106,890 = −49, 106,895 = −34, 106,905 = −95.
- **Correction** : rogner les 40 dernières ms des deux clips, avec un court fondu de sortie, puis remonter. Aucune parole n'est touchée : le fond est à −84 dB avant le clic.
  `ffmpeg -i n_v1_bonus.wav -af "atrim=end=1.895,afade=t=out:st=1.875:d=0.02" …` et `ffmpeg -i n_v2_etape2.wav -af "atrim=end=1.235,afade=t=out:st=1.215:d=0.02" …`.
  Mieux encore : un fondu de sortie de 20 ms appliqué par `remonter.py` à toute réplique posée (correction générique, à noter dans le RETEX).

### A3. V1, 27,33 s et 112,00 s : première syllabe de démo tronquée (« Voici », « Ce réglage »)
- **Constat** : le son de la démo commence trop tard d'environ 50 à 80 ms. Le niveau passe de −120 dB à −26 dB en 10 ms, sans montée. Le « V » de « Voici » et le « s » de « Ce » sont amputés, ce qui donne une attaque sèche. Par comparaison, la même phrase « Voici… » placée dans V2 (3,09-3,13 s) monte naturellement : −94, −63, −39, −23 dB.
- **Preuve** : source à 10 ms. Avant 41,05 : …−86, −81, −75, −47, −31, −21 (la parole commence vers 41,00). Avant 123,95 : −62, −61, −59, −53, −41, −31, −27, −25 (la parole commence vers 123,87). Vidéo V1 : 27,32 = −120, 27,33 = −52, 27,34 = −26 ; 112,00 = −41, 112,01 = −26.
- **Correction** : `d110.son_avant` passe de 0,2 à **0,35** (début du son à 40,90 ; la source est en silence numérique de 40,76 à 40,97, `bon1` finit à 40,75). `d215.son_avant` passe de 0,2 à **0,35** (début à 123,80 ; silence numérique avant 123,87).
  Les autres entrées sont correctes : d321 (parole à 212,27), d625 (432,18), d409 (−57 dB seulement avant 290,65), d514 (378,44 à −92 dB).

### A4. V2, 82,6 s : « Le Texas est **toujours** choisi » renvoie à un choix jamais montré ni dit dans V2
- **Constat** : la première phrase de l'ouverture (« Pilotage commercial est filtré sur le Texas ») a été retirée à cause du « P » mal prononcé. Le spectateur de V2 voit le tableau de bord déjà filtré sur « État : TX », mais rien ne le dit. À 82,6 s, « toujours » suppose un choix antérieur. Or ce filtre est le cœur de l'étape 1 : « le filtre État reprend la valeur du filtre État de ce tableau de bord », puis « Filtré sur ce produit et sur le Texas ». La vidéo doit se comprendre seule, et ici ce n'est pas tout à fait le cas.
- **Preuve** : `V2_medium.txt` lignes 0-5 (aucune mention du Texas avant 82,6 s) ; `planches/V2_002.50_debut.png` (« État : TX » visible mais petit).
- **Correction (sans synthèse)** : remplacer l'image fixe d'ouverture par la vraie action, prise dans la source avec sa voix d'origine. Nouveau segment `{"source":"travail/en_deux/livree.mp4","debut":241.80,"fin":248.60,"son":true,"geler_apres":…}` : « Je descends jusqu'à la carte et clique sur le Texas. Le filtre État passe au Texas. » La parole va de 241,85 à 248,55, avec du silence numérique de part et d'autre. Ordre : « Voici « Pilotage commercial ». » sur l'image fixe, ce segment (+6,8 s), puis « Comment ouvrir… » sur l'image figée de 248,6 s (TX actif, carte visible). Les images sont propres : `planches/livree_241_texas_option.png`. La démo de l'étape 1 repart en haut de page après les diapositives, donc sans faux raccord.
  Option a minima : laisser tel quel. « État : TX » est à l'écran, mais « toujours » reste orphelin.

---

## MINEUR

### M1. V1 + V2 : le bandeau « Bon à savoir » reste seul, net, sur la diapositive suivante pendant environ 0,3 s
- **Constat** : chaque superposition finit 0,3 s **après** la fin de son segment, puis s'efface en 0,3 s. Pendant le fondu vers la diapositive, le bandeau reste à pleine opacité alors que la capture disparaît dessous. Il flotte ensuite seul sur la diapositive : V1 97,8-98,1 s, 181,0 s, 265,9-266,2 s, 312,9-313,2 s ; V2 105,3-105,6 s, 160,0-160,4 s. Dans V2, le bandeau est encore visible quand « En résumé » commence (160,24 s).
- **Preuve** : `planches/V1_fin_bon1_f2_fin.png` (97,8-98,0 s), `planches/V2_159.70_d5_resume.png` (160,20 s), `V1_265.67_d3_bonus.png`, `V1_312.50_d6_resume.png`, `V2_104.97_d4_e2.png`. Dans les specs, la `fin` des superpositions dépasse la durée des segments : 70,55 > 70,27 ; 68,8 > 68,5 ; 66,2 > 65,9 ; 32,35 > 32,05 ; 76,9 > 76,6 ; 41,75 > 41,45.
- **Correction** : `fin` = durée du segment − fondu du segment suivant. V1 : p1_bon 69,85, p2_bon 68,2, p3_bon 65,5, p6_bon 31,65. V2 : p4_bon 76,2, p5_bon 41,05. Le bandeau disparaît ainsi avant la capture.

### M2. V1 + V2 : respiration courte avant chaque démo, et voix qui démarre sur la diapositive
- **Constat** : entre la dernière phrase d'une diapositive et la première phrase d'une démo, il n'y a que 0,9 à 1,0 s de blanc. V1 : 26,40 → 27,33 ; 111,01 → 112,00 ; 198,97 → 199,93 ; 279,75 → 280,78. V2 : 27,58 → 28,48 ; 117,45 → 118,37. De plus, la première phrase de la démo commence 0,3 à 0,5 s avant que le tableau de bord soit visible : « Voici… » à 27,33 alors que l'image apparaît vers 27,6-28,0 ; « Mode édition » à 28,48 alors que l'image apparaît vers 28,8-29,2.
- **Preuve** : `V1_silences.txt`, `V2_silences.txt`, `planches/V1_entrees_demo_fines.png`, `planches/V2_entrees_demo_fines.png`.
- **Correction** : allonger de 0,4 s les diapositives « Où » qui précèdent une démo : V1 `img09`, `img14`, `img20`, `img24` ; V2 `img08`, `img13`. Le blanc monte ainsi à environ 1,3 s, l'écart image/voix ne change pas.

### M3. V1, 174,5-181,4 s : image figée avec une infobulle « Gizmo / Somme de Total 43 597 », barre Gizmo en surbrillance alors que le filtre est retiré
- **Constat** : pendant les 7 s du « Bon à savoir » 2, l'image montre une infobulle et la barre Gizmo mise en avant, alors que la voix vient de dire « Tout revient comme avant ». L'image se lit quand même, mais elle est ambiguë (« Somme de Total » est un libellé technique).
- **Preuve** : `planches/V1_174.50_d2_bon.png`, `V1_180.40_bon2_etats.png`.
- **Correction** : figer une image où la souris a quitté la barre. Si la source n'en offre pas, accepter tel quel.

### M4. V1 + V2 : sous le bandeau, une ligne de « Meilleurs produits » apparaît à moitié coupée
- **Constat** : par exemple « Incredible Aluminum Knife » dans V1 à 94 s. On voit des demi-lettres sous le bandeau. C'est cosmétique.
- **Preuve** : `planches/V1_094_bandeau_plein.png`. Le bandeau lui-même est très lisible : corps d'environ 36 px, affiché 6,5 à 7,5 s pour 4,5 à 5,5 s de voix, sans rien masquer d'utile.
- **Correction** : remonter le bandeau d'environ 30 px (`ref_y`) ou le poser sur la carte. Facultatif.

### M5. V2, 142,4-146,3 s : 3,9 s sans voix après « Un clic, et je retrouve « Pilotage commercial » »
- **Constat** : la réplique nouvelle (2,88 s) est plus courte que l'ancienne (4,1 s). Il reste un blanc de 3,9 s pendant lequel le curseur traverse la page. C'est le plus long blanc des deux vidéos.
- **Preuve** : `V2_silences.txt` (142,41-146,33), `planches/V2_141.00_retour.png`.
- **Correction** : acceptable tel quel. Sinon, retirer environ 1,2 s de la source entre 402,9 et 404,1 s en découpant `d514` en deux (le son y est déjà coupé par `muet`). Il faut alors décaler de −1,2 s `bon5`, `p5_bon` et le `t` des segments suivants, puis vérifier le saut de curseur.

### M6. Libellés de diapositives incohérents (image seulement, la voix n'est pas en cause)
- **V2** : le plan (12,9 s) et le résumé (168 s) disent « Carte de lien » ; la diapositive d'étape (105-118 s) dit « **Cartes** de lien ». La voix dit « Les cartes de lien… ».
- **V1** : le plan dit « Appliquer **plusieurs** filtres d'un coup », la diapositive bonus « Appliquer **les** filtres d'un coup », le résumé « Régler plusieurs filtres d'un coup ».
- **V1 et V2** : les bandeaux « Bon à savoir » gardent l'apostrophe droite (« l'exploration », « s'ouvre »), alors que les diapositives refaites ont l'apostrophe typographique.
- **Correction** : `diapos.py` (« Carte de lien » au singulier, ou le pluriel partout ; un seul libellé pour le bonus) et `../cartes.py` (’).

### M7. V1, 4,6-6,5 s : « Creusons-le **sans quitter le tableau de bord** » est contredit à 53 s
- **Constat** : à 53 s, la voix dit « Une nouvelle question s'ouvre », puis « La flèche de retour ramène au tableau de bord ». L'exploration fait donc bien quitter le tableau de bord.
- **Correction** : couper « sans quitter le tableau de bord » dans `n_v1_ouverture.wav` (dans le clip, après « Creusons-le » : vers 2,2-3,9 s, avant « Exploration » à ≈ 4,0 s ; à caler sur les silences du clip). On obtient « Un chiffre vous étonne ? Creusons-le : exploration, filtrage croisé… ». La phrase reste naturelle, et l'image (plan) n'en dépend pas. Facultatif.

### M8. Défauts hérités de la source, toujours visibles
- V1 52,30-52,40 s : 3 images de page **vide** (gris clair) entre le menu « Ventiler par » et la nouvelle question (source ≈ 66,02-66,15 s), puis un zoom flou (52,5-52,8 s).
- V1 60,97 s : un éclair d'une image, tableau de bord **sans cartes** (source ≈ 74,7 s).
- V1 291,3-291,5 s : transition de zoom floue.
- V2 76,57-76,63 s : « Chargement… » après « Sauvegarder ».
- **Preuve** : `planches/V1_sauts_demo.png`, `planches/V2_sauts_demo.png`.
- **Correction possible** pour la page vide de V1 52,3 s, qui tombe dans un silence (51,20-52,94 s) : découper `d110` en [41,25 ; 66,00] + [66,17 ; 104,70] en coupe franche, puis décaler de −0,17 s `bon1` et `p1_bon`. Le reste est à laisser.

### M9. V1 : crête vraie à −0,45 dBTP
- V2 est à −2,2 dBTP. Les livraisons précédentes sont à environ −1,4 dBTP. 12 échantillons dépassent −1,5 dBFS, sans doute un dépassement de l'AAC après le limiteur à −1 dBFS.
- **Correction** : limiteur à −1,5 dBFS (`alimiter=limit=0.84`) avant l'encodage.

### M10. V2, ouverture (3,1-14,6 s) : jugée compréhensible et naturelle
Pour mémoire, ce n'est pas un défaut. On entend « Voici « Pilotage commercial ». » (voix d'origine, 0,55 s de pause), puis « Comment ouvrir la fiche d'un produit d'un clic, puis revenir ? Deux étapes… ». Le niveau est identique : −12,2 dB contre −11,8 dB. L'image correspond : le tableau de bord pendant la question, puis le plan à 8,9 s, puis les points 1 et 2 qui arrivent à 10,43 et 12,9 s, en même temps que « Une destination personnalisée » (10,46) et « une carte de lien » (12,92). Seul manque : le Texas (voir A4).

### M11. V1, 31,2 s : Whisper medium entend « Nouvembre »
La transcription de la source entendait « Novembre ». La prononciation est peut-être un peu sourde. C'est hérité. Il suffit de l'écouter une fois, aucune correction n'est proposée.

---

## Lecture « spectateur » (transcriptions complètes : `V1_medium.txt`, `V2_medium.txt`)
- **V1** : le fil est clair : ouverture, plan, 3 fonctions, bonus, résumé, « À vous de jouer ». Aucune référence à une chose absente de V1. « J'ai réglé la carte des États de la même façon » prépare bien « Je descends jusqu'à la carte et clique sur le Texas » (229 s). Les quatre « Bon à savoir » arrivent après leur démo et correspondent mot pour mot à leur bandeau. Le résumé « …pour comprendre et piloter la page. Et Appliquer pour les gros tableaux de bord » s'enchaîne bien : le blanc de 0,73 s entre `res1` et `res2` est bon et rien de « Les destinations… » ne déborde (source à −120 dB sur 466,48-466,88).
- **V2** : le fil est clair : question, deux étapes, deux démos, « Bon à savoir », résumé. Il manque seulement l'introduction du Texas (A4). La phrase « Sur meilleur produit, l'icône comportement au clic » suppose que l'on connaît le « Comportement au clic ». Le chemin est affiché sur la diapositive « Où », c'est acceptable.
- **Prononciation** : rien de fautif détecté dans les répliques nouvelles. Whisper reconnaît « Voici pilotage commercial », « Première étape », « Deuxième étape », « Un clic et je retrouve pilotage commercial ».
