# QA 3 : jonctions après la coupe de l'écriture des requêtes (12 décembre 2026)

Vidéo contrôlée : `allegee/video.mp4` (315,9 s, rendue à 12:01, après `montage.json` de 11:53). Instants en s de
`video.mp4` (= `--essai` + 2,5 s). Preuves dans `travail/c3/qa3/`.

## Verdict

**LIVRABLE** : 0 bloquant, 1 à corriger (0 crédit), 6 mineurs.
Les deux nouvelles coupes ne se voient pas comme des sauts : fondu de 0,3 s vers la requête terminée, image tenue pendant
r1/r2, curseur qui repart de là où il était, pauses de 0,63 à 0,78 s de part et d'autre, aucun claquement, niveau égal.
La suite reste compréhensible sans les passages coupés. Seul défaut net : au 2ᵉ raccord, le geste « Sauvegarder » part
pendant r2 et la fenêtre s'ouvre avant que la voix dise « Je la sauvegarde ».

## Constats

### À corriger

1. **134,67-137,06 : la fenêtre « Enregistrer » s'ouvre pendant r2, avant « Je la sauvegarde »** (voix et image décalées).
   - Preuve : `j06c_demo3_clic.jpg`, `j06_r2_reprise.jpg`. L'image tenue finit à 134,67 (scan pleine résolution : 0 pixel
     modifié de 130,47 à 134,64). Le curseur quitte alors l'éditeur pendant « texte, » (134,34-135,00), clique sur
     « Sauvegarder », et l'assombrissement plein écran arrive à **136,10** (écart d'image 70) pendant « date. »
     (136,02-136,36). « Je la sauvegarde » ne vient qu'à 137,06. Le panneau « created / Type de variable : Date »,
     que r2 est justement en train de nommer, disparaît sous le voile sur le mot « date ».
   - Au 1er raccord (démo 1), c'est dans le bon ordre : image tenue jusqu'à 23,87, « Je sauvegarde » à 24,34, curseur sur
     « Sauvegarder » vers 25,9 puis fenêtre (`j03c_demo1_sauvegarde.jpg`).
   - Correction (0 crédit) : dans `monter.py`, `RACCORDS[2]`, allonger de 0,55 à **1,55 s** le temps entre la fin de r2 et
     la reprise de la voix d'origine. `geler_avant` de demo3 passe de 4,51 à ≈ 5,51 s. Le curseur part alors à ≈ 135,67,
     la fenêtre s'ouvre à ≈ 137,1 (0,75 s après r2) et « Je la sauvegarde » tombe à ≈ 137,9, après un silence de
     1,58 s (< 4 s). Ensuite `specs`, `rendre`, habillage, et vérifier la planche autour de 137 s.

### Mineurs

2. **130,13-130,43 : fondu de l'UNION zoomée vers la fenêtre entière de la requête 2**, sur la dernière syllabe de
   « simples » (place_alors finit à 130,36). Le cadrage passe du gros plan à la vue entière. On le lit comme un changement
   de scène, sans saut de curseur, puisque les deux écrans n'ont rien en commun (`j05_demo2_demo3.jpg`). Possible, sans
   obligation : fondu de 0,4 s, comme les autres changements de scène.
3. **Formulation de r2 juste après « Place alors aux paramètres SQL simples. »** : on entend « paramètres simples » deux
   fois en 4 s, et « Puis la même » renvoie à la question de r1 (110 s plus tôt). L'image lève le doute (même
   `SELECT * FROM accounts`). À laisser : le changer coûterait une génération.
4. **Pendant r2, seul « created → Date » est lisible dans le panneau** ; que « plan » soit en texte ne se voit qu'à
   l'icône « T » du widget « Plan » (`f_132.0.png`). La voix le dit, et c'est cela que la suite utilise (« parce que j'ai
   déclaré ce paramètre simple en texte », 160,2). À laisser.
5. **Pendant r1, seul le lien « created → Accounts · Created At » est visible** (`f_20.0.png`). Celui de Plan est au-dessus,
   hors du panneau affiché. « J'ai indiqué à Metabase que ce filtre porte sur la colonne Plan » (44,6) renvoie donc à un
   geste coupé, mais r1 (« reliés à leurs colonnes ») suffit à le préparer. À laisser.
6. **RAPPORT.md, « Écarts connus »** : il annonce des images tenues de « 5,4 et 3,9 s ». Mesure : 18,47-23,87 (5,4 s
   avec le fondu) et 130,13-134,67 (**4,5 s** avec le fondu, 4,2 s sans). Après la correction 1, ≈ 5,5 s.
7. **Whisper medium** : « De façon » pour la greffe f1 du récapitulatif (274,2, déjà noté en QA2) ; homophones « Moi et
   Année », « relis », « est » pour « et » (10,4) ; « colonne Plain ». Aucun mot coupé ni manquant aux jonctions.
   Rappel QA2 : blanc le plus long, 3,67 s (123,65-127,32), après « par exemple : ». Il reste < 4 s.

## Ce qui a été mesuré

Méthode : une planche à 10 i/s sur ±1 s par jonction, avec l'écart d'image 384×216 et l'enveloppe sonore à 10 ms
(`jNN_*.jpg`). Pour les coupes franches et les fins d'image tenue, un écart pleine résolution image par image (seuil
25 niveaux). Silences par `silencedetect` à −40 dB / 0,25 s. Transcription faster-whisper medium (int8) sur 6 fenêtres
≤ 58 s coupées dans des silences (`transcription_medium.txt`, mots horodatés dans `whisper_mots.json`). Survol à 1 i/s
(`survol_1ips_1…4.jpg`). Sonie mesurée avec `ebur128`.

| Jonction (instant) | Image | Son : silence autour (s) |
|---|---|---|
| titre → cartes (10,50) | même source, continue (0 px jusqu'à l'animation de la source, 10,60) | f1 → i2b : 0,28 s, enchaînés (« Deux façons : ») |
| f1 intro (9,32-10,07) | carte tenue | avant 0,62 ; fondu d'entrée depuis −180 dB, sortie −49 → −180 dB en 20 ms |
| cartes → demo1 (18,47-18,77) | fondu vers la requête 1 terminée, puis image tenue (0 px jusqu'à 23,87) | fin de i2b 18,03 → « D'abord » 18,82 : **0,78** |
| r1 → voix d'origine (23,71 / 24,31) | le curseur repart à 23,87 du point où il était ; la main devient flèche, comme dans la source (`gel1_fin_survol.png`) | **0,64** ; « Je sauvegarde » entier (24,34) |
| demo1 → demo2 (118,03) | 0 px sur ±0,2 s | 1,66 |
| muet demo2 (123,66-125,78) / place_alors (127,25) | UNION montrée | « exemple » fini à 123,68 ; « Place » entier (127,42) ; blanc 3,67 |
| demo2 → demo3 (130,13-130,43) | fondu, voir 2 | fin de place_alors 130,36 → « Puis » 131,06 : **0,67** |
| r2 → voix d'origine (136,36 / 136,94) | geste trop tôt, voir 1 | **0,63** ; « Je la sauvegarde » entier |
| demo3 → demo4 (169,20) | 0 px | 2,37 |
| demo4 → demo5 (203,27) | seuls le caret et le curseur bougent, sans saut (`curseur_203.png`) | 2,69 |
| demo5 → demo6 (209,43) | caret seul | 1,90 |
| demo6 → diapo (220,67) | fondu 0,4 | 0,90 |
| diapo titre → carte (224,85) | fondu 0,35 sur « c'est le regroupement temporel » | s1 continue (prévu) |
| carte → section (226,82) | fondu 0,4 | 1,29 |
| section → récap (266,62) | fondu 0,4 ; « En résumé » commence 0,44 s avant (`son_avant`) | 2,41 |
| f1 récap (274,15-274,90) | récap | avant 1,54 ; après 0,83 ; muet jusqu'à 275,45 à −180 dB (rien de « variables ») |
| récap → bientôt (312,95) | 0 px | 0,69 |
| fin animée (≈ 314,4) | habillage | « À bientôt ! » finit à 314,21 |

- **Claquements** : sur toute la piste, recherche de pics isolés de la dérivée (> 25 dB au-dessus du voisinage, fenêtres
  de 5 ms). 31 pics trouvés, tous sur des consonnes à l'intérieur de la parole ou sur des attaques venues du silence
  (« Bref », « Sur », « Il se relie »). Aucun à une jonction. Chaque voix posée entre et sort en fondu sur du silence
  numérique ; les sources sont muettes (−180 dB) à toutes les coupes de démo (101,55, 195,8, 198,2, 259,5).
- **Niveaux** (RMS des trames actives) : i2b −15,5 ; **r1 −15,6** ; voix d'origine suivante −14,3 ; « par exemple »
  −14,6 ; place_alors −15,2 ; **r2 −15,1** ; voix d'origine suivante −14,9 dB. Écarts ≤ 1,3 dB.
- **Sonie** : −16,1 LUFS intégrés, LRA 5,8 LU, crête −1,4 dBFS (échantillon et vraie crête).
- **Blancs** : aucun > 4 s (le plus long fait 3,67 s, à 123,65). 0-2,5 s : miniature muette, puis 0,5 s avant i1.
- **Survol à 1 i/s** : aucune régression grossière. Dans l'ordre : miniature, carte d'ouverture, requête 1, démo filtres
  de champ, cartes, UNION, requête 2, démo paramètres simples, diapositives, section, récapitulatif avec la carte
  « Regroupement temporel », fin.
- **Transcription** : tout le texte attendu, dans l'ordre. r1 : « D'abord, une question SQL à deux filtres de champ reliés à leur
  colonne. » ; r2 : « puis la même avec deux paramètres simples. plan en texte, created en date. »

## Ce qui reste compréhensible sans les passages coupés

| Voix d'origine gardée | Ce qui la prépare encore |
|---|---|
| « Je sauvegarde la question, directement dans le tableau de bord des comptes » (24,3) | requête 1 terminée à l'écran, r1 |
| « J'ai indiqué à Metabase que ce filtre porte sur la colonne Plan » (44,6) | r1 « reliés à leurs colonnes » (voir 5) |
| « Je la sauvegarde, elle aussi » (137,1) | premier enregistrement à 24,3 |
| « Cette carte affiche une erreur tant que ses paramètres n'ont pas de valeur » (142,1) | la phrase s'explique seule ; carte « Un problème est survenu… » visible (`f_143.png`) |
| « …parce que j'ai déclaré ce paramètre simple en texte » (160,2) | r2 « plan en texte » (voir 4) |
| « J'avais choisi mois et année pour le filtre de champ » (175,9) | montré et dit à 96-102 (démo 1, gardée) |
| « Or, un paramètre SQL n'accepte qu'une valeur » (179,3) | « Une seule valeur » cochée sur la requête 2 (`f_132.0.png`) |
| Titres des cartes « Question SQL avec filtres de champ / avec paramètres simples » | saisis dans les deux fenêtres d'enregistrement gardées (26-31, 136-141) |

Aucune phrase gardée ne renvoie à quelque chose qui n'est plus ni montré ni dit.
