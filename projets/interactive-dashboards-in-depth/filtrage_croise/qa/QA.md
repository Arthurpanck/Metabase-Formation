# QA indépendante : « Filtrage croisé et filtres liés dans un tableau de bord Metabase » (Intermédiaire 17)

Contrôle du 11 décembre 2026. Vidéo habillée de 272,57 s (4:33), non habillée de 267,11 s.
Habillée = non habillée + 2,5 s (miniature devant), puis 2,95 s de fin animée.
Instants notés **hab** (vidéo habillée) / **nh** (non habillée).

## Verdict global : NON en l'état (0 bloquant, 2 à corriger, 11 mineurs)

Aucun constat bloquant. Le cahier des charges est tenu sur le fond :
- l'exploration a disparu ;
- la numérotation 1 / 2 / + est cohérente partout ;
- l'ouverture motion couvre les quatre arguments, et ses chiffres sont exacts au chiffre près ;
- la sonie, les silences, la fin, le titre et la miniature sont conformes.

Deux corrections sont à faire avant livraison, toutes deux sans nouvelle synthèse vocale et en un seul rendu :
1. le résumé dit encore « pour **comprendre** et piloter la page », un reste de la partie « exploration » retirée ;
2. les répliques nouvelles n'ont pas de fondu de sortie (défaut de `monter.py`), ce qui laisse un petit claquement à la fin de o3 et de « suite ».

Une fois ces deux points corrigés, la vidéo est **LIVRABLE**.

---

## BLOQUANT

Aucun.

## À CORRIGER

### C1. Résumé : « pour comprendre et piloter la page » renvoie à l'exploration retirée
- **Instant** : hab 251,6-254,8 s / nh 249,1-252,3 s (clip `res1b`).
- **Entendu** : « En résumé. Le filtrage croisé et les filtres liés, pour comprendre et piloter la page, et « Appliquer » pour les gros tableaux de bord. »
- **Vu** : la diapositive affiche « Piloter la page d'un clic → Filtrage croisé » et « Proposer des choix cohérents → Filtres liés ».
- **Pourquoi c'est un problème** :
  - Dans la source, la phrase était « L'exploration, le filtrage croisé et les filtres liés, pour comprendre et piloter la page ».
  - « Comprendre » était la promesse de l'exploration. L'ancienne ligne du résumé était « Comprendre un chiffre, ponctuellement → Explorer un graphique » (`integree_17.mp4`, 5:16).
  - Le mot reste donc orphelin. Il contredit le recentrage demandé : des réglages pour piloter la page, et non pour lire.
- **Correction (sans synthèse)** : couper « comprendre et » dans la voix d'origine. Les deux bornes tombent dans des occlusions de plosive ; enveloppe de `travail/en_deux/livree.mp4` relevée par fenêtres de 10 ms :
  - avant le /k/ de « comprendre » : 464,65-464,69 s, environ −55 dB ;
  - avant le /p/ de « piloter » : 465,44-465,51 s, environ −57 dB.

  Dans `monter.py`, remplacer `res1b` par deux extraits enchaînés sans pause, puis décaler `t2`, `ts` et `tf` de −0,81 s :
  - `res1b1 = (461.745, 464.665)` ;
  - `res1b2 = (465.475, 466.75)`.

  Les deux occlusions se raccordent naturellement. On obtient : « …et les filtres liés pour piloter la page, et « Appliquer »… ».

### C2. Répliques nouvelles sans fondu de sortie : claquement à la fin de o3 et de « suite »
- **Instants** : fin de o3 (« …ceux qui le consultent. ») à hab 26,37 / nh 23,87 ; fin de « suite » (« …c'est la vidéo suivante. ») à hab 264,82 / nh 262,32. Dans une moindre mesure, fin de o4 à hab 32,57 / nh 30,07 (coupée à −45 dB).
- **Mesuré** :
  - Les clips `travail/filtrage/clips/n_o3.wav` et `n_suite.wav` se terminent sur des échantillons non nuls.
  - Crête de la dernière milliseconde : 0,0153 pour o3 et 0,0192 pour « suite », soit 10 à 11 fois la valeur efficace des 20 ms qui précèdent.
  - Dans le mixage final, une fenêtre de 4 ms monte à −28,6 dBFS (o3) et −27,9 dBFS (suite), juste après une traîne à −50 dB, puis le son passe à 0 numérique.
  - On entend un « tic » au casque, contraire à la norme « pas de claquement en fin de réplique ».
- **Cause** :
  - Dans `extraire()`, la commande est `ffmpeg -ss a -i src -t D -af "afade=in,areverse,afade=in,areverse"`.
  - Placé après `-i`, `-t` est une option de **sortie**. La chaîne `areverse` porte donc sur tout le reste du fichier source, et le fondu de sortie tombe à la fin du mp3, pas à la fin du clip.
  - Le fondu d'entrée, lui, fonctionne : la première milliseconde vaut 0.
  - Le même défaut touche les `EXTRAITS`, mais sans effet, car ces coupes tombent dans du 0 numérique.
- **Correction (sans synthèse)** :
  - Passer `-t` avant `-i`, ou remplacer la chaîne par `afade=t=out:st={D-0.03}:d=0.03`.
  - Pour o3 et « suite », finir le clip 10 à 15 ms plus tôt, avant la remontée finale.
  - Relancer `extraire`, `specs` et `rendre`, puis remesurer la dernière milliseconde de chaque clip, qui doit valoir 0 ou presque.

## MINEUR

### M1. « Première fonction » : la plosive initiale est rognée
- **Instant** : hab 34,07 / nh 31,57.
- **Constat** :
  - Le clip `f1num` commence à 23,05 s, alors que l'explosion du /p/ de « Première » est à 23,055 s (enveloppe par fenêtres de 5 ms).
  - Le fondu d'entrée de 20 ms l'atténue d'environ 12 dB : le clip démarre à −35 dB au lieu de partir du silence.
  - Whisper entend toujours « Première fonction », mais l'attaque est molle.
- **Correction** : commencer `f1num` à 23,00 s. La source est en 0 numérique jusqu'à 23,00 s.

### M2. « …d'un coup » faible à la fin de l'ouverture
- **Instant** : hab 32,36-32,57 / nh 29,86-30,07.
- **Constat** :
  - Dans la génération ElevenLabs o4, « coup » est 15 à 20 dB sous le reste de la phrase (−28 à −45 dB, contre −10 à −12 dB pour les autres syllabes).
  - Whisper, sur la vidéo complète, coupe « d'un » et « coup » de part et d'autre d'un trou de 0,6 s.
  - Le mot reste reconnu, mais l'idée clé du bonus finit étouffée.
- **Correction** : appliquer environ +6 dB sur les 0,25 dernières secondes de `n_o4.wav` (`volume` avec `enable='gte(t,5.36)'`), ou accepter en l'état.

### M3. Respiration courte entre la démo du filtrage croisé et son « Bon à savoir »
- **Instant** : hab 110,41-111,06 / nh 107,91-108,56.
- **Constat** :
  - Le silence mesuré est de 0,65 s, contre 0,90 s (d3 → bon3) et 1,22 s (d6 → bon6) pour les deux autres « Bon à savoir ».
  - « …tout revient comme avant. Bon à savoir… » enchaîne vite.
- **Correction** : `voix_bon_apres` à 0,6 pour `bon2` (le gel s'allonge de 0,25 s).

### M4. Ouverture de 31,3 s pour une cible d'environ 20 à 30 s
- **Instant** : hab 2,5-33,8 / nh 0-31,32.
- **Constat** : très légèrement au-dessus de la cible. La voix occupe 0,90-30,07 s, et la fin d'animation laisse une respiration de 1,52 s avant « Première fonction », dans la norme.
- **Correction (facultative)** : `OUV_GAP` à 0,45 et `OUV_FIN` à 1,0, puis nouveau `timeline` et rendu de l'animation. On gagne environ 0,7 s. Rien n'oblige à le faire.

### M5. Pronom ambigu dans l'ouverture : « Ils se règlent une fois… »
- **Instant** : hab 20,0-26,4 / nh 17,5-23,9.
- **Constat** :
  - La phrase suit immédiatement celle sur les filtres liés. À l'oreille seule, « ils » (prononcé « il se règle ») renvoie aux filtres liés.
  - L'image lève l'ambiguïté : les deux cases « Comportement au clic » et « Filtres liés » sont cochées sous « Celui qui construit ».
- **Correction** : aucune sans synthèse. À accepter.

### M6. Pause de 3,2 s en milieu de phrase, héritée de la source
- **Instant** : hab 137,39-140,56 / nh 134,89-138,06.
- **Constat** : « Pour l'instant, dans Ville, [3,2 s] je tape A. ». La pause est sous la limite de 4 s, mais elle coupe la phrase. Elle figurait déjà dans la version précédente (même plage de démo).
- **Correction** : accepter, ou raccourcir d'environ 1 s dans la démo d3 si le curseur reste immobile pendant ce temps (à vérifier image par image).

### M7. La diapositive du bonus n'a pas de ligne « Où »
- **Instant** : hab 201,7-216,6 / nh 199,2-214,1.
- **Constat** :
  - Les fonctions 1 et 2 affichent « Où : Édition › … ».
  - Le bonus n'a pas de ligne « Où », alors que `diapos/f_bonus_ou.png` est déjà rendue (« Où : Menu … › Modifier les paramètres › Appliquer automatiquement »).
  - Elle soulignerait que ce réglage ne se fait **pas** en mode édition, à l'inverse des deux autres.
  - L'ancienne version n'avait pas non plus cette ligne : ce n'est pas une régression.
- **Correction** : ajouter `f_bonus_ou.png` comme 4e étape du bloc bonus (environ 2,5 s avant la fin du bloc). La diapositive reste déjà 7,6 s sur `f_bonus_quand.png`.

### M8. « Toute la page » est une simplification
- **Instant** : hab 9-11,6 (bulle « Toute la page se met à jour ») et voix « filtre toute la page ».
- **Constat** :
  - Le graphique cliqué n'est pas filtré : la démo le dit (« Le graphique, lui, reste complet »).
  - La carte des États n'est pas reliée au filtre État : vérifié par l'API sur le tableau de bord 3.
  - L'animation respecte ce câblage : barres et carte restent complètes. Seul le libellé simplifie, et la diapositive suivante dit correctement « Mettre à jour toutes les cartes reliées au filtre ».
- **Correction** : aucune requise.

### M9. Ouverture, bonus : l'interrupteur est dessiné dans l'en-tête du tableau de bord
- **Instant** : hab 27-33,8.
- **Constat** : dans Metabase, « Appliquer automatiquement les filtres » se trouve dans le panneau « Paramètres du tableau de bord », ouvert par « … › Modifier les paramètres », comme le montre la démo. Ici, c'est une stylisation, et la démo rétablit l'emplacement réel.
- **Correction** : aucune requise (M7 suffirait à lever le doute).

### M10. Claquements de fin de fichier hérités dans la voix des démos
- **Instants (nh)** : 107,91, 86,23, 148,93, 157,14 et 218,50 (hab = +2,5).
- **Constat** :
  - En fin de réplique, la source (`livree.mp4`) contient des transitoires de 4 ms à −21 / −24 dBFS, suivis de 0 numérique (par exemple à 186,41 s dans la source, fin de « …comme avant. »).
  - Ils étaient déjà dans la version précédente ; ce n'est pas un effet de ce montage.
- **Correction (générique, hors périmètre)** : fondu de 15 ms à chaque fin de parole dans la voix des démos. À traiter pour toute la série plutôt qu'ici.

### M11. Fiche d'intégration
- `slug` vaut encore « interactive-dashboards-explorer-filtrer » : le mot « explorer » renvoie à la partie retirée.
- La description ne cite que la documentation `/dashboards/interactive`. Ajouter `/dashboards/linked-filters`, déjà dans `documentation`.
- La numérotation « À voir avant » (Débutant n° 19 et n° 16, Intermédiaire n° 18) correspond aux branches intégrées les plus récentes : `origin/claude/visualiser-autrement`, `metriques-refonte`, `filtres-types`. Elle ne correspond ni au `PLAYLISTS.md` de la branche courante (n° 17 et n° 15), ni à `main` (n° 16 et n° 14). Le vérifier au moment de l'intégration.

---

## Ce qui a été vérifié et trouvé conforme

### Cahier des charges
- **Retrait de l'exploration**
  - Plus aucune diapositive, démo ou « Bon à savoir » sur l'exploration, et pas de recyclage.
  - Seule mention restante : le libellé d'interface « Ouvrir le menu d'exploration détaillée », état par défaut du panneau « Comportement au clic ». C'est normal.
- **Ce qui est gardé**
  - Le filtrage croisé, les filtres liés et le bonus sont là, chacun avec sa démo.
  - Chaque « Bon à savoir » vient après sa démo : hab 110-117, 195-201 et 243-248.
  - La phrase sur la carte des États est conservée (hab 116,7-122,3).
  - Fil d'étapes 1 / 2 / + identique dans l'ouverture et les diapositives.
  - La voix dit « Première fonction, le filtrage croisé » et « Deuxième fonction, les filtres liés » : greffes naturelles, pauses de 0,53 et 0,62 s, comme la virgule d'origine.
- **Ouverture : les quatre arguments sont dits et montrés, et exacts**
  - Les chiffres et listes de l'animation ont été contrôlés sur Metabase v0.65.9.3 en marche (API, en lecture seule) et contre les images de la démo :
    - KPI : 189 594 / 3 357 / 56,48 sans filtre ; Gizmo 43 597 / 783 / 55,68 ; Gizmo + TX 2 468 / 39 / 63,28 ; Widget + TX 4 077 / 67 / 60,85 ;
    - meilleurs produits Gizmo + TX : 408 / 239 / 186.
  - Villes :
    - 1 966 villes en tout (comptage distinct de `CITY` : 1966) ;
    - 160 villes pour le Texas (valeurs de `p_ville` avec `p_etat=TX` : 160), en tête Abilene, Agua Dulce, Alpine, Alto, Amarillo, comme dans la démo ;
    - Abbeville n'est pas au Texas, donc la combinaison « Aucun résultat » est juste.
  - Câblage réel du tableau de bord : clic sur la barre → Catégorie, clic sur la carte → État, Ville liée à État, comme dans l'animation.
  - Le bandeau « 1 filtre modifié » puis « 2 filtres modifiés », « Appliquer », « Annuler » est conforme à `verif/captures`.
  - La bannière « Vous êtes en train d'éditer ce tableau de bord. » est identique à la démo.
  - « Réglé une fois, pour tous » couvre le comportement au clic et les filtres liés, en mode édition, conformément à la documentation. Le bonus n'est pas présenté comme un réglage du mode édition, ce qui est exact (la démo passe par « … › Modifier les paramètres »).
- **Remontage**
  - Le résumé n'a plus la ligne « Explorer un graphique » et garde « À suivre : naviguer entre tableaux de bord ».
  - La réplique « suite » est exacte : « Comportement au clic » → « Aller vers une destination personnalisée » est bien le sujet de l'Intermédiaire 18.
- **Titre, miniature et fiche**
  - Titre de 64 caractères (`len()` Python), mot-clé en tête, « Metabase » présent.
  - Miniature en 1280 × 720 : titre sur 2 lignes, pastille Intermédiaire, vignette tirée de la vraie démo (liste des villes filtrée sur TX).
  - Elle est identique à l'image à 1,0 s de la vidéo habillée (écart 0,001).
  - Rang 17, durée « 4:33 » exacte (272,57 s).

### Normes de la série
- **Sonie**
  - −16,1 LUFS pour l'habillée et la non habillée (comme l'ancienne version), crête vraie −2,2 dBFS.
  - Par réplique, les nouvelles sont entre −15,9 et −16,6 LUFS et la voix reprise entre −15,5 et −17,0. Pas d'écart perceptible.
- **Voix homogène** : F0 médiane de 215 à 229 Hz pour les nouvelles répliques, contre 216 à 250 Hz pour la voix reprise. Centroïde spectral du même ordre (1,2 à 1,7 kHz).
- **Respirations aux jonctions de sections**
  - Toutes entre 0,9 et 1,6 s : ouverture → F1 1,52 ; F1 → démo 0,94 ; bon2 → États 1,29 ; États → F2 1,29 ; F2 → démo 0,95 ; démo → bon3 0,90 ; bon3 → bonus 1,48 ; bonus → démo 1,00 ; démo → bon6 1,22 ; bon6 → résumé 1,59.
  - Seule exception : démo → bon2 à 0,65 s, voir M3.
- **Silences** : aucun de plus de 4 s (le plus long fait 3,23 s, dans la démo du bonus, nh 223,8).
- **Coupes**
  - Toutes les greffes de voix d'origine tombent dans du 0 numérique, sans syllabe coupée.
  - Seule exception : l'attaque de « Première », voir M1.
  - Les débuts de démo (`son_avant`) n'entament aucun mot.
- **Fin**
  - Dernière parole à nh 266,39 s ; fin de la non habillée à 267,11 s, soit 0,72 s plus tard.
  - Puis la fin animée commune : identique à celle de l'ancienne version (écart 0,00 à −2,5, −1,5 et −0,5 s).
- **Terminologie** : « Comportement au clic », « Mettre à jour un filtre de tableau de bord », « Filtres liés », « Appliquer automatiquement les filtres », « Appliquer » et « Paramètres du tableau de bord » correspondent à l'écran.

## Méthode
- **Images extraites et lues en planches** (images de travail dans `/tmp/claude-0/s/167275696365/scratchpad/qa/`) :
  - 1 image/s sur l'ouverture (0-36 s), puis 1 image toutes les 3 s jusqu'à la fin ;
  - pleine résolution sur 14 instants de l'ouverture ;
  - pas de 0,1 à 0,5 s autour de chaque raccord : ouverture → diapositive, gel du « Bon à savoir », coupe franche d2etats / d2etats_b à nh 116,43 (curseur quasi immobile, acceptable), transitions floues de zoom héritées de la source ;
  - ancienne version à 1 image toutes les 4 s, pour comparaison.
- **Écoute par transcription**
  - faster-whisper medium (int8, fr, `word_timestamps`) sur la vidéo habillée entière.
  - Mots relus aux raccords, et voix d'origine retranscrite autour de chaque greffe (`livree.mp4` 22-25, 104-108, 194-198 et 458-477 s).
- **Mesures**
  - `ebur128` global et par réplique ; `silencedetect` (−45 dB, 0,5 s) ; `scdet`.
  - Enveloppes par fenêtres de 2 à 20 ms aux bornes de tous les clips (source et mixage) ; échantillons extrêmes des clips.
  - F0 et centroïde spectral par clip.
- **Exactitude**
  - API Metabase locale (v0.65.9.3), en lecture seule : câblage du tableau de bord 3, valeurs des filtres, comptages distincts.
  - Captures de `verif/captures/`.
