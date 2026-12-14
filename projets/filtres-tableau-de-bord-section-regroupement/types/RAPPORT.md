# Version longue de Débutant 19 : « Filtres de tableau de bord Metabase : les 7 types, créer et relier »

Demande : allonger la section des types de filtres de « Filtres de tableau de bord Metabase : créer, relier et configurer »
(Débutant 19, 7:04, habillée) en démontrant dans Metabase les 4 types encore jamais montrés (Emplacement, Nombre, Booléen,
ID), puis clore la section par une diapositive « type → ce qu'il filtre → exemple » pour les 7 types. Rien n'est coupé.
Nouveau titre et nouvelle miniature.

**Livré ici** (rien n'est modifié dans `videos_fr_entreprise/`, `playlists.json`, `PLAYLISTS.md` : intégration à faire) :

| Fichier | Contenu |
|---|---|
| `Filtres de tableau de bord Metabase - les 7 types, créer et relier.mp4` | la vidéo : **513,27 s (8:33)**, 1920×1080, 30 i/s, H.264 crf 17, AAC 48 kHz stéréo |
| `miniature.png` | miniature 1280×720 (« Les 7 types de filtres / de tableau de bord », Débutant) ; `cartes/miniature_1920.png` = même image en 1920×1080, posée en ouverture |
| `fiche.json` | titre (66 car.), titre de miniature, playlist Débutant, rang 19, description au format PLAYLISTS.md, prérequis, pourquoi ici, durée |
| `qa/RAPPORT_QA.md` | rapport de la QA indépendante (Opus, effort high) |

## Où, et pourquoi là

Les démos sont posées **juste après la démonstration « Regroupement temporel »**, à **310,867 s** de la vidéo d'avant
(après « Une seule question par indicateur, quelle que soit l'échelle de temps. »), et avant « Revenons à notre tableau de
bord. ». Raisons :
- la section suit un fil (« non plus choisir une période, mais changer d'échelle ») qui va du survol du menu jusqu'à la
  démo du regroupement : y intercaler 80 s d'autres types entre « Ici, c'est « Regroupement temporel » qu'il me faut » et
  son ajout aurait coupé ce fil ;
- après le regroupement, l'enchaînement est naturel : « Voyons les quatre autres types en action », dans l'ordre du menu
  survolé juste avant (Emplacement, Nombre, Booléen, ID), puis la diapositive des 7 types clôt la section, et la vidéo
  reprend comme avant (« Revenons à notre tableau de bord. ») ;
- à 310,867 s l'image est fixe depuis 306,6 s et la voix se tait depuis 309,66 s : coupe franche invisible. La nouvelle
  prise part de la même image (même tableau de bord « Ventes au fil du temps », filtre « Regroupement temporel: Année »,
  même cadre 1440×836 / fenêtre 1458 px / haut 114, même position du curseur) : écart d'image nul au raccord.

| Vidéo livrée | Contenu |
|---|---|
| 0 – 2,5 s | **nouvelle miniature** (2,1 s fixe + fondu 0,4 s vers la 1re image), comme l'habillage d'origine (RETEX §93) |
| 2,5 – 310,87 s | vidéo d'avant, inchangée (écart d'image ≤ 0,13/255, son : bruit de réencodage) |
| 310,87 – 390,5 s | **prise nouvelle** (80,0 s) : Emplacement, Nombre, Booléen, ID |
| 390,5 – 400,1 s | **diapositive récapitulative** (`cartes/recap.png`, fondus 0,4 s) |
| 400,1 – 513,27 s | suite de la vidéo d'avant (310,87 → 424,12 s), inchangée, fin animée comprise |

## Les 4 démos (Metabase 0.65.9.3, compte neuf, `preparer_donnees.py --reset`)

Chaque démo : crayon → entonnoir → type → « Sélectionner... » sur une carte → colonne → « Connexion automatique » →
« Sauvegarder » → pastille → valeur → « Ajouter un filtre » → effet sur les cartes. Détail et libellés : `PLAN.md`.

| Type | Relié à | Valeur | Effet visible |
|---|---|---|---|
| Emplacement | User → « State » (8 cartes par connexion automatique) | « TX » | « Chiffre d'affaires » 256,520.85 → 19,642.96, toutes les cartes changent |
| Nombre | « Total », opérateur « Supérieur ou égal à » | 100 | commandes par an 452 / 3 610 / 4 242 → 5 / 54 / 1 624, 144,826.64 |
| Booléen | « Active Subscription » de « Comptes par offre » (les 8 cartes de commandes : « Aucun champ valide ») | « Vrai » | 2,378 / 31 / 86 → 445 / 9 / 10 |
| ID | « User ID » (connexion automatique) | 2298 | pastille « ID: Antoinette Mertz - 2298 », 2 / 11 / 8 commandes, 446.64 |

La valeur précédente est effacée (×) avant Nombre et Booléen ; « Booléen: Vrai » reste pendant l'ID (il ne touche que la
carte du bas, hors champ). Carte ajoutée pour le Booléen : `preparer_donnees.py` (9ᵉ carte « Comptes par offre », table
Accounts, rangée 28, sous les cartes visibles en fin de section : invisible dans les images d'avant).

## Répliques nouvelles (Clémence `i21CEl4V2LyRfaESBSjO`, `eleven_v4`, API REST, une génération par réplique)

| # | Texte | car. (texte / envoyé) |
|---|---|---|
| 1 | Voyons les quatre autres types en action. | 41 / 41 |
| 2 | « Emplacement », que je relie à « State », l'État du client. | 60 / 54 |
| 3 | Je choisis « TX » : les cartes ne montrent plus que le Texas. | 61 / 57 |
| 4 | « Nombre », réglé sur « Supérieur ou égal à », puis je le relie à « Total ». | 76 / 67 |
| 5 | Au moins 100 dollars : les petites commandes disparaissent des cartes. | 70 / 70 |
| 6 | Avec « Booléen », seule la carte « Comptes par offre » a une colonne vrai ou faux. | 84 / 75 |
| 7 | « Vrai » : il ne reste que les abonnements actifs. | 50 / 46 |
| 8 | Enfin, « ID », relié à « User ID », retrouve un client par son identifiant. (lu « I.D. ») | 75 / 73 |
| 9 | Son nom s'affiche, et seules ses commandes restent. | 51 / 51 |
| 10 | (diapositive) En résumé : les sept types de filtres, et ce que chacun filtre. | 63 / 63 |

**Crédits consommés : 667 caractères envoyés** (597 pour les 10 clips gardés + 70 pour une 1re version de la réplique 6,
rejetée : « Booléen » en tête de réplique entendu « D'où les uns » par Whisper, même sans rognage ; la réplique a été
réécrite, pas relancée telle quelle). Plafond 700 respecté. Compteur du compte : 5 795 restants au début de la session,
4 644 juste avant la génération (d'autres sessions puisent dans le même compte). Réplique 5 changée avant génération à la
demande de la session parente (l'ancienne « … presque toutes en 2027 » aurait dérouté un débutant).
`glossaire.py verifier … --ecran travail/types/ecran` (glossaire 0.65.9.3 extrait de l'image filmée) : **0 bloquant**
avant chaque génération. Contrôle Whisper medium de chaque clip, 1 s de silence devant : premier mot reconnu partout
(« Boulé 1 » = « Booléen », comme dans la section déjà validée), aucun claquement de fin de clip (bruit isolé après la
parole ≤ 0,01 s ; clips rognés à la parole + 0,1 s par `mots_clips.py`).

## Comment (voix d'abord, gestes calés sur les mots)

1. Scénario (sous-agent Opus, effort xhigh) : `scenes.js`, `caler_T.py`, `PLAN.md`, répliques provisoires ; `--debug`
   jusqu'à TERMINÉ deux fois de suite après reset et compte neuf ; captures `--explore`.
2. Traducteur voyant (sous-agent Opus, effort high) : texte final en voyant l'écran (`contexte_ecran.py`), réplique de la
   diapositive ; glossaire à 0 bloquant.
3. Voix : `generer_voix_api.py` (réplique 1 seule d'abord), `mots_clips.py` (clips utiles + mots horodatés Whisper medium),
   `caler_T.py` (chaque geste sur le mot qui le nomme ; écrit `timing.json`).
4. Prise : `preparer_donnees.py --reset`, compte neuf, `moteur.js --record` (Xvfb), `rendu_parallele.py` → 70,67 s.
5. Images de chargement (squelettes, cartes à moitié dessinées, 1 à 4 images après « Sauvegarder », « Ajouter un filtre »,
   « Effacer ») remplacées par la 1re image stable : `sans_squelettes.py` (détection automatique, 16 images) puis
   `--plages 1693-1696:1697` (rechargement d'une seule carte, relevé par la QA).
6. Gestes lisibles : `vitesse_curseur.py` + `proposer_ralentis.py` relevaient 28 trajets trop rapides (×1,25 à ×2,5) : la
   prise avait pris jusqu'à 20 s de retard à l'enregistrement et le recalage comprimait les trajets. Appliqués par
   `figer_ralentir.py` (`ralentis.json` : 28 ralentis + 5 trajets recomposés, +9,4 s → 80,0 s). Les voix gardent leur
   écart à leur geste d'ancrage (`caler_T.py`) sur la nouvelle échelle de temps.
7. Montage : `outils/montage/remonter.py montage.json` (miniature, vidéo d'avant [2,5 ; 310,867], prise, diapositive,
   vidéo d'avant [310,867 ; fin]) ; les répliques sont mises au niveau de la parole conservée, +1,5 dB après la QA.
   `remonter.py` corrigé au passage : conversions YUV ↔ BGR exactes (RETEX §104).

## Contrôles

- **Raccords** : planche aux 3 raccords (`travail/types/img/raccords_final.png`) ; écart image à image nul à 310,87 s ;
  fondus 0,4 s autour de la diapositive ; parties communes identiques à la vidéo d'avant (≤ 0,06 en 192×108, ≤ 0,13 en
  pleine définition), fin identique.
- **Whisper medium sur la vidéo entière** : tout le texte, dans l'ordre ; dans la partie nouvelle : « Voyons les quatre autres
  types en action. / Emplacement, que je relis à state, l'état du client. / Je choisis TX. Les cartes ne montrent plus que le
  Texas. / Nombre. Régler sur supérieur ou égal à. Puis je le relis à total. / Au moins 100 dollars. Les petites commandes
  disparaissent des cartes. / Avec Boulet 1, seule la carte compte par offre à une colonne vrai ou faux. / Vrai. Il ne reste
  que les abonnements actifs. / Enfin, ID, relié à User ID, retrouve un client par son identifiant. / Son nom s'affiche et
  seules ses commandes restent. / En résumé, les sept types de filtres et ce que chacun filtre. / Revenons à notre tableau de
  bord. ».
- **Volume** : −16,2 LUFS sur la vidéo entière, répliques nouvelles au niveau des existantes (voir « QA »).
- **Gestes** : arrêt de 0,46 à 0,75 s avant chacun des 40 clics, ≥ 1,09 s entre deux clics (QA) ; une 2ᵉ passe de
  `proposer_ralentis.py` ne relève plus que des fragments de 100-240 px (artefact des images répétées du ralenti).

## QA indépendante (Opus, effort high, sans les conclusions du monteur) : `qa/RAPPORT_QA.md`

0 bloquant, 2 à corriger, 6 mineurs. Corrigés : **1** voix nouvelle ≈ 1,5 LU trop basse (−17,4 LUFS contre −15,9 pour les
répliques existantes) → +1,5 dB ; **2** 4 images de chargement de « Comptes par offre » à 367,26 s → remplacées ;
**6** exemple de la diapositive « Gizmo » (montré seulement après) → « Doohickey » (montré avant) ; **8** durée de la fiche,
tableau des répliques de `PLAN.md`. Non corrigés (mineurs, voir écarts) : 3, 4, 5, 7.
Mesuré après correction (vidéo livrée) : répliques nouvelles −16,2 à −15,6 LUFS (médiane des répliques existantes −15,9),
partie nouvelle −15,9 LUFS, vidéo entière **−16,2 LUFS** ; rechargement du Booléen en un seul changement d'image ; parties
communes toujours identiques (≤ 0,09) ; diapositive « Doohickey ; titre contenant « shoes » ».

## Écarts connus

- **Démos de 17 à 21 s** (10-15 s demandées) : 10 à 12 clics par démo avec les règles de lisibilité (trajet ≥ 0,6 s,
  arrêt 0,4 s) ; durée totale 8:33 au lieu de ≈ 8:20.
- **Silences** de 5 à 8 s pendant les gestes (le plus long : 8,0 s entre « Sauvegarder » et la valeur du Nombre) et 5,2 s
  sur la diapositive (temps de lecture du tableau).
- **Ralentis en post-production** (images répétées) : quelques trajets gardent une pointe de 1 775-1 976 px/s (règle :
  1 600), vitesses moyennes < 950 px/s.
- Infobulles des cibles pendant l'arrêt avant le clic (« Sélectionner... », pastilles) et survol du titre d'une carte
  ≈ 0,6 s après « Ajouter un filtre » du Booléen (menu « … » de la carte visible ≈ 2,4 s).
- « Total » est dit ≈ 1 à 2 s avant son clic (« puis je le relie à « Total » »).
- Noms de colonnes de la base d'exemple en anglais (« State », « Total », « Active Subscription », « User ID ») ; la voix
  les cite tels qu'à l'écran.
- L'image de fin de la prise garde « Booléen: Vrai » et « ID: Antoinette Mertz - 2298 » ; la diapositive cite « titre
  contenant « shoes » », montré juste après elle.
- Versions : prise en Metabase 0.65.9.3, section du 9 décembre en 0.65.9.1, reste en 0.65.6.1 (aucun écart visible).
- Numérotation : la consigne dit Débutant 19 (branche intégrée du 10 décembre au soir) ; sur `main`, la même vidéo est
  encore n° 16. Les renvois « (Débutant, n° 16 / n° 20) » de la description sont ceux de la numérotation à 19.

## Refaire

```bash
P=projets/filtres-tableau-de-bord-section-regroupement
python3 $P/preparer_donnees.py && python3 $P/types/preparer_donnees.py            # données (section, puis 9e carte)
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py $P/types/script_fr.json travail/types/clips
python3 $P/types/mots_clips.py && python3 $P/types/caler_T.py                      # clips utiles, mots, timing.json
python3 $P/types/preparer_donnees.py --reset; (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P/types)
DISPLAY=:99 node outils/enregistrement/moteur.js $P/types --record travail/types/raw.mkv
python3 outils/montage/rendu_parallele.py --projet $P/types --raw travail/types/raw.mkv --sortie travail/types/prise.mp4
python3 $P/types/sans_squelettes.py travail/types/prise.mp4 travail/types/prise_nette.mp4
ffmpeg -i travail/types/prise_nette.mp4 -f lavfi -i anullsrc=r=48000:cl=stereo -c:v copy -c:a aac -shortest travail/types/prise_muette.mp4
python3 outils/montage/figer_ralentir.py $P/types/ralentis.json                    # -> prise_lente.mp4
python3 $P/types/sans_squelettes.py travail/types/prise_lente.mp4 travail/types/prise_lente2.mp4 --plages 1693-1696:1697
(cd $P/types && python3 recap.py) && python3 outils/montage/remonter.py $P/types/montage.json
```
Les instants de `ralentis.json`, `--plages` et `montage.json` (voix) valent pour la prise filmée ici
(`anchors_reference.json`, `raw_reference.t0`) ; une nouvelle prise demande de les relever de nouveau.
