# QA : Intermédiaire 05 (refonte), section « ne garder que les colonnes utiles » reportée

- **Fichier contrôlé** : `videos_fr_entreprise/2-intermediaire/05 - Jointures Metabase - relier plusieurs tables et choisir le bon type.mp4`. Il est identique octet pour octet à `travail/jc/nouvelle.mp4` (même md5).
- **Format** : 1920×1080, 30 i/s, H.264, 10 060 images, soit 335,333 s. AAC 48 kHz stéréo, 335,353 s.
- **Référence** : `travail/jc/livree.mp4` (297,9 s, 8 937 images).
- **Source de la section** : `travail/jc/matin.mp4`, images 9463-10585.
- **Instants** : tous ceux de ce rapport sont ceux de la nouvelle vidéo.
- **Lecture seule** : aucune vidéo ni aucun fichier suivi par git n'a été modifié. Images et mesures sont dans `travail/jc/qa/`.
- **Réserves déjà connues** : celles de `QA_colonnes.md` (m1 à m5) et les écarts connus de `RAPPORT_colonnes_refonte.md` ne sont pas recopiés ici.

> Copie versionnée du rapport de QA (`travail/jc/qa/QA.md`) ; seule une sélection d'images est versionnée, dans
> [`colonnes_refonte/`](colonnes_refonte/) ; les autres images citées sont restées dans `travail/jc/qa/` (non versionné).
> Suites données : m1 gardé (écart connu), m2 et m3 corrigés.

## Verdict : **livrable**, avec 3 réserves mineures

Il n'y a aucun écart bloquant ni majeur.

- Le raccord d'entrée est invisible.
- Le fondu de sortie part bien du tableau à 5 colonnes.
- Le reste de la vidéo est identique à la référence, à l'image près.
- Le son est continu, et le texte est complet et dans l'ordre.
- Dans ce nouveau contexte, la section ne contredit aucun écran ni aucune phrase de la vidéo.

Une seule réserve touche l'image : un résidu très faible de l'ancien tableau à 7 colonnes et de l'ancien curseur, sur 4 images du fondu. On ne le voit qu'en arrêt sur image.

## 1. Raccord d'entrée (image 7329 → 7330, 244,300 → 244,333 s)

| Contrôle | Résultat | Preuve |
|---|---|---|
| Images 7320-7329 contre la référence | PSNR RGB de 55,0 à 55,7 dB : réencodage seul | `psnr_debut.log` |
| Images 7330-7344 contre matin 9463-9477 | PSNR de 49,8 à 50,1 dB : 2e génération d'encodage | — |
| Saut entre 7329 et 7330 | Écart moyen 0,39/255. 1 331 px changent de plus de 20 niveaux (max 45 niveaux, sur 6 px). Ces pixels sont tous sur des contours de texte : lissage légèrement différent entre la prise d'origine et la reprise de ce matin. Aucun décalage, aucun changement de zoom, aucune image parasite. Le curseur (main) est au même point (240, 955), sur la même cellule surlignée. Les écarts entre images voisines avant et après valent 0,00 à 0,03. | `entree_7329.png`, `entree_7330.png`, `entree_7329_7330_zoom.png` (×2, avec l'écart ×4), `entree_curseur_7329_7330.png` |
| Mouvement | L'image reste immobile de part et d'autre de la coupe. Le dézoom de la section ne commence que 0,7 s plus tard. | — |

À l'écran, rien ne se voit. En revanche, le chiffre du rapport est faux (voir m2).

## 2. Raccord de sortie et fondu (images 8452-8465, 281,733-282,167 s)

- **Image 8452** (dernière de la section) : elle est identique à matin 10585 (PSNR 51,5 dB). Elle montre le tableau à 5 colonnes, sans zoom, avec la flèche à droite de « Produits → Prix ». Preuve : `sortie_8452.png`.
- **Poids du tableau à 5 colonnes** dans chaque image du fondu, mesuré sur le contraste de ses textes :

  | Image | Poids mesuré |
  |---|---|
  | 8453 | 0,915 |
  | 8454 | 0,828 |
  | 8455 | 0,750 |
  | 8456 | 0,665 |
  | 8457 | 0,582 |
  | 8458 | 0,505 |
  | 8459 | 0,427 |
  | 8460 | 0,341 |
  | 8461 | 0,254 |
  | 8462 | 0,168 |
  | 8463 | 0,084 |
  | 8464 | 0,002 |

  C'est bien la rampe 1 − i/12 : le fondu part du bon écran.
- **Fantôme global** : le poids de l'ancien tableau à 7 colonnes reste entre −0,004 et +0,018 (le pire à 8460). Ce n'est pas le fantôme franc du premier essai décrit dans la docstring. Il reste pourtant un résidu de contours : voir m1.
- **Carte pure dès 8465** : elle est identique à la référence 7342 et suivantes (PSNR 55-56 dB). Preuve : `sortie_8465.png`.
- **Images regardées en pleine résolution** : `sortie_8453.png`, `sortie_8455.png`, `sortie_8457.png`, `sortie_8459.png`, `sortie_8461.png`, `sortie_8463.png` et `sortie_8464.png`.

## 3. Reste de la vidéo inchangé (PSNR ffmpeg, toutes les images, pas un échantillon)

| Plage | Comparée à | PSNR | Fichier |
|---|---|---|---|
| Nouvelle [0, 7330), 7 330 images | Référence [0, 7330) | minimum 50,8 dB, moyenne 59,3 dB | `psnr_debut.log` |
| Nouvelle [7330, 8453), 1 123 images | matin [9463, 10586) | minimum 48,7 dB, moyenne 60,0 dB | `psnr_section.log` |
| Nouvelle [8465, fin), 1 595 images | Référence [7342, fin), décalage +1 123 | minimum 52,7 dB, moyenne 60,8 dB | `psnr_fin.log` |
| Nouvelle 8453-8464, 12 images | Référence 7330-7341 | de 22 à 50 dB | — |

Sur la dernière ligne, l'écart est attendu : ce sont les images recalculées du fondu.

Nombre d'images : 7 330 + 1 123 + 12 + 1 595 = 10 060, et 8 937 + 1 123 = 10 060. Le compte est juste.

## 4. Son

- **Jonctions** : 244,3333 s et 281,7667 s. À ±20 ms autour de chacune, les échantillons valent exactement 0 et le saut maximal est nul : pas de clic.
- **Identité de la bande son**, sans décalage :
  - avant 244,333 s : identique à la référence ;
  - section : identique à matin 315,433-352,867 s ;
  - après 281,767 s : identique à la référence décalée de 37,433 s (1 échantillon près).
  - L'écart résiduel est de −32 dB pour les trois parties : c'est le réencodage AAC.
  - Les 20 ms d'audio en plus en fin de fichier sont le remplissage AAC.
- **Pauses** (seuil −50 dBFS) :
  - « …ni total. » finit à 243,8 s et « Dernier conseil » commence à 244,7 s : environ 0,95 s de silence, de 244,00 à 244,94 s. Les pauses entre phrases du passage durent de 0,3 à 0,66 s : la reprise est naturelle.
  - Fin de c04 à 280,68 s, puis le fondu (281,77-282,17 s), puis « Allons plus loin » à 282,2 s : 1,54 s de silence.
  - Aucun silence de plus de 2 s.
- **Sonie** (EBU R128, `sonie_qa.txt`) :

  | Passage | Niveau intégré | Crête vraie |
  |---|---|---|
  | Ensemble | **−16,2 LUFS** | **−1,2 dBFS** |
  | 0-244,33 s | −16,2 LUFS | −1,2 dBFS |
  | Section | −16,3 LUFS | −4,3 dBFS |
  | 281,77 s-fin | −16,1 LUFS | −1,4 dBFS |
  | Démo juste avant (196-244 s) | −15,9 LUFS | — |
  | Référence | −16,1 LUFS | −1,2 dBFS |

  La section est au même niveau que ce qui l'entoure.
- **Transcription** : Whisper `small`, langue fr, 236-292 s (`whisper_small_236-292.txt`). Le modèle `medium` n'est pas en cache et le Hub HF limite les téléchargements.
  - Ordre entendu : « …sans commande ni total. » → c01 → c02 → c03 → c04 → « Allons plus loin. Sans identifier en commun, on fabrique la clé avec une expression personnalisée. » → « Nouveau, puis question. »
  - Tout le texte est là, dans l'ordre, et aucun mot n'est coupé.
  - Les seuls écarts sont les homophones déjà connus : « non / Nom », « donné / Données », « idée produit / ID produit », « tout sélectionnée », « identifier en commun ».

## 5. Cohérence pédagogique dans le nouveau contexte

**L'enchaînement voix avant → section → voix après est naturel.**
- « Les produits 1, 3 et 10 sont là, sans commande ni total. » est suivi de « Dernier conseil, pour tous les types : … ».
- Dans la refonte comme dans l'ancienne vidéo, les conseils de « Quelle jointure choisir ? » (≈ 3:00-3:16, `planche_170-210.png`) précèdent la démo. « Dernier conseil » ne sonne donc pas faux.
- « Pour tous les types » couvre bien la démo, qui vient de passer par trois types.
- « Allons plus loin » qui suit ouvre un autre sujet. « Dernier » vaut pour la partie sur les types : pas de contradiction avec la suite.

**Aucune contradiction avec la démo sur la base d'exemple (1:20-2:04, `planche_demo_exemple_80-124.png`).**
- d4 (« les colonnes de Produits arrivent à droite ») montre le résultat élargi de toutes les colonnes de Products. c01 (« une jointure ajoute toutes les colonnes de la table jointe, et le résultat s'allonge vers la droite ») le confirme.
- La flèche à côté de « Produits » dans le bloc « Joindre des données », que la section utilise, est déjà visible dans cette démo. On voit son infobulle « Choisir des colonnes » à 258,3 s (`section_258.3.png`).

**Aucune contradiction avec la suite.**
- « cinq colonnes au lieu de sept » renvoie au tableau qu'on vient de voir.
- Plus aucun écran Commandes / Produits ne suit.
- La carte « Pour aller plus loin » et la partie Accounts / People ne dépendent pas des colonnes affichées.
- Le résumé f1-f2 reste vrai. Il ne parle pas des colonnes, mais cet écart est déjà connu.

**Rien de propre au nouveau contexte ne sonne faux.**
- La pastille « Petite base « test » » ne couvre que les 5 premières secondes de la démo.
- La section reste dans cette base, sous le même cadrage, et son fondu de sortie est dans le style de la refonte (0,4 s).

## 6. Fiche (`videos_fr_entreprise/playlists.json`, entrée « Intermédiaire » rang 5)

- **Durée** : `duree_s` 335,35 et `duree` « 5:35 ». C'est cohérent avec le fichier (conteneur 335,353 s, vidéo 335,333 s). `PLAYLISTS.md` (ligne 72) indique aussi 5:35.
- **Puce ajoutée** : « Ne garder que les colonnes utiles : décocher, dans « Choisir des colonnes », celles de la table jointe et du bloc « Données » qui ne servent pas ». Elle est juste et fidèle à l'écran :
  - l'infobulle « Choisir des colonnes » s'affiche sur les deux flèches, à 258,3 s (`section_258.3.png`) et 268,1 s (`section_268.1_crop.png`) ;
  - les deux sélecteurs sont montrés, celui de Produits et celui de Commandes (bloc « Données »).
- **Place de la puce** : elle est bien juste avant « Pour aller plus loin », mais voir m3.

## Écarts

### Bloquants
Aucun.

### Majeurs
Aucun.

### Mineurs

**m1. Résidu de l'ancien tableau à 7 colonnes et de l'ancien curseur dans le fondu.**
- **Instants** : images 8459-8462 (281,97-282,07 s). Trace plus faible sur 8456-8458 et 8463.
- **Constat** : en arrêt sur image à 100 %, on distingue :
  - des traînées grises aux emplacements des colonnes « Produits → Nom » et « Produits → Prix » de l'ancien tableau (x ≈ 1 080-1 580 : « …Granite Chair », « 73,99 »…) ;
  - le contour de l'ancienne main (≈ 245, 955) et de sa cellule surlignée ;
  - les chiffres de l'ancienne colonne « ID produit ».
- **Mesure** : sur les contours de l'ancien tableau, la variation locale atteint au 99e centile 7,6 niveaux à 8460 (max 22), 6,6 à 8461 et 4,6 à 8462. Partout ailleurs, elle reste à 1,6 niveau. Dans le fondu d'origine, ces mêmes contours valaient 41 à 48 niveaux en moyenne à ces images. Le résidu ne fait donc que quelques % de l'ancien tableau. À vitesse normale (4 images, pendant que tout s'efface), il est à peine perceptible. Le rapport affirme « aucun fantôme » : c'est à nuancer.
- **Cause** : le fantôme moyen est bien annulé (poids résiduel ≤ 0,02). Ce qui reste, c'est le bruit de compression des images du fondu d'origine. Ces images ont été encodées avec l'ancien tableau, et X' = X + w·(S − D) recopie ce bruit.
- **Essai** : avec des poids mesurés image par image (0,363 au lieu de 0,333 à 8460…), le 99e centile ne passe que de 10 à 8. Changer les poids ne suffit pas.
- **Preuves** :
  - `fondu_8460_droite_1x1.png` (100 %) ;
  - `fondu_ancien_curseur_8457-8463.png` (×2 ; images 8457, 8459, 8460, 8461 et 8463, de haut en bas) ;
  - `fondu_droite_8459_8463_vs_livree.png` et sa version `_contraste` (nouvelle à gauche, référence à droite) ;
  - `fondu_8460_residu_x8.png` (passe-haut ×8 : on y lit tout l'ancien tableau, très atténué).
- **Correction proposée** (facultative) : rendre à nouveau, sans fondu, les 0,4 premières secondes de la carte « Pour aller plus loin » à partir de son motion design (bloc de `refonte/montage.json`). Faire ensuite un vrai `xfade` de 12 images depuis la dernière image de la section. Sinon, garder tel quel et corriger la phrase « aucun fantôme » du rapport. Il serait utile d'ajouter à PIÈGES v81 que X' = X + w·(S − D) laisse le bruit de compression de D.

**m2. Chiffres et lien du rapport inexacts** (`videos_fr_entreprise/_refontes/types-de-jointures/RAPPORT_colonnes_refonte.md`). L'écart ne concerne que la documentation.
- **Raccord d'entrée** : le rapport (et la docstring de `inserer_refonte.py`) donne « 59,5 dB » et « PSNR 58-60 dB ». J'ai mesuré :
  - 47,0 dB entre les images voisines 7329 et 7330 de la vidéo livrée ;
  - 45,5 dB RGB (48,5 dB en luminance) entre les sources, refonte 7329 et matin 9463.
  - La différence est un lissage de texte (§ 1), invisible, mais le chiffre est faux.
- **Parties communes** : le rapport donne 64-65 dB et 62 dB. J'ai mesuré en moyenne 59,3, 60,0 et 60,8 dB, avec un minimum de 48,7 dB. La conclusion « identique » reste vraie.
- **Lien cassé** : le rapport renvoie à `qa/QA_colonnes_refonte.md`, qui n'existe pas.
- **Correction proposée** : corriger les chiffres, nuancer « aucun fantôme » (m1), et copier ce rapport à l'emplacement du lien (ou changer le lien).

**m3. Ordre des puces de la fiche.**
- **Constat** : la nouvelle puce suit « Quelle jointure choisir selon ce que vous voulez garder ». La puce d'avant, « Changer le type de jointure dans l'éditeur et comparer les résultats », est placée avant « Quelle jointure choisir ». Or, à l'écran, la carte « Quelle jointure choisir ? » (≈ 3:00-3:16) précède la démo dans l'éditeur (3:16-4:04), et la section suit la démo. Cette inversion existait déjà. Avec la nouvelle puce, la fiche laisse croire que la section suit la carte « choisir ».
- **Preuve** : `planche_170-210.png` ; `playlists.json`, entrée rang 5.
- **Correction proposée** : intervertir les deux puces existantes. L'ordre devient : « Quelle jointure choisir… », puis « Changer le type de jointure dans l'éditeur… », puis « Ne garder que les colonnes utiles… », puis « Pour aller plus loin… ». Reformulation facultative : « …celles de la table jointe et de la table de départ (bloc « Données ») qui ne servent pas ». Régénérer ensuite `PLAYLISTS.md`.

## Fichiers produits (`travail/jc/qa/`)

- **Entrée** : `entree_7328.png`, `entree_7329.png`, `entree_7330.png`, `entree_7331.png`, `entree_7340.png`, `entree_7329_7330_zoom.png` et `entree_curseur_7329_7330.png`.
- **Sortie** : `sortie_8452.png` à `sortie_8465.png`.
- **Fondu** : `fondu_*.png`.
- **Planches** : `planche_section_244-282.png`, `planche_demo_exemple_80-124.png`, `planche_170-210.png` ; `section_258.3.png` et `section_268.1_crop.png`.
- **Mesures** : `psnr_debut.log`, `psnr_section.log`, `psnr_fin.log`, `sonie_qa.txt` et `whisper_small_236-292.txt`.
