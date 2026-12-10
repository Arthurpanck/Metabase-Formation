# « Tableaux de bord interactifs » coupée en deux vidéos (remontage, 10 décembre 2026)

Source : l'Intermédiaire n° 16 « Tableaux de bord interactifs Metabase : explorer, filtrer, naviguer » (8:02 habillée).
Remontage à partir de sa **version non habillée** (livraison A1, 476,76 s :
`git show 8205e4c^:videos_fr_entreprise/_refontes/interactive-dashboards-in-depth/video.mp4`). **Aucune nouvelle prise** :
les démonstrations sont reprises telles quelles, avec les ralentis, images figées et trajets recomposés de l'audit A1.

| | Vidéo 1 | Vidéo 2 |
|---|---|---|
| Titre YouTube | **Explorer et filtrer un tableau de bord Metabase : clic et filtres liés** (70 car.) | **Naviguer entre tableaux de bord Metabase : de la liste à la fiche** (65 car.) |
| Fichier | `16 - Explorer et filtrer un tableau de bord Metabase - clic et filtres liés.mp4` | `17 - Naviguer entre tableaux de bord Metabase - de la liste à la fiche.mp4` |
| Miniature (titre court) | « Explorer et filtrer / un tableau de bord » (`miniature_1.png`) | « Naviguer entre / tableaux de bord » (`miniature_2.png`) |
| Durée habillée | **5:29** (328,8 s) | **3:01** (181,1 s) |
| Sonie | −16,1 LUFS | −16,0 LUFS |
| Fiche | `fiche_1.json` (rang 16) | `fiche_2.json` (rang 17) |

Autre titre possible pour la vidéo 2, plus « mot-clé » : « Naviguer entre tableaux de bord Metabase : destination, carte de lien » (69 car.).

Les deux remplacent la n° 16 ; « Événements » passe de 17 à 18, « Graphiques trompeurs » de 18 à 19.
`video_1.mp4` / `video_2.mp4` : versions **non habillées** (pour un rehabillage éventuel, cf. HABILLAGE.md).

## Ce qui a changé par rapport à la vidéo d'origine

| Diagnostic | Traitement |
|---|---|
| Catalogue de six fonctions sans fil conducteur ; persona « Claire » abandonné | deux vidéos, chacune avec une question métier : « un chiffre vous étonne, que cache-t-il ? » (1) et « comment ouvrir la fiche d'un produit d'un clic, puis revenir ? » (2). Claire n'est plus citée (sa seule autre mention, « Un clic, et Claire retrouve son tableau de bord… », est remplacée). |
| Alternance consulter / construire | la vidéo 1 reste du côté de celui qui creuse un chiffre (les deux réglages au clic y sont présentés comme « le réglage » d'une fonction de lecture), la vidéo 2 est entièrement du côté de celui qui construit le parcours. |
| « Bon à savoir » avant la démonstration | retirés des diapositives ; chacun passe **après** sa démo, sur l'image figée de fin de démo avec le bandeau « Bon à savoir » d'origine (`../cartes/pK_bon.png`) et le clip de voix d'origine. |
| Réglage hors champ de la carte des États | phrase nouvelle : « J'ai réglé la carte des États de la même façon : un clic sur un État remplit le filtre « État ». », sur le passage où le curseur survole la carte (source 187,0-193,6 s, son d'origine coupé). |
| « Appliquer automatiquement les filtres » sans lien | **gardé en bonus court à la fin de la vidéo 1** : c'est un réglage de filtres (thème de la vidéo), annoncé dans le plan (« Et en bonus, appliquer plusieurs filtres d'un coup »), et l'image s'enchaîne (la démo part du tableau de bord filtré sur TX, l'état laissé par les filtres liés). Raccourci : diapositive sans le panneau « Où ». |
| Numérotation « Quatrième / Cinquième / Sixième fonction » | vidéo 2 : « Première étape : » / « Deuxième étape : » (nouvelles) greffés devant la voix d'origine coupée après « …fonction : » ; bonus : « Pour finir, un bonus : » devant « L'application des filtres… ». |
| Mentions de version | aucune. |

Diapositives reconstruites (`diapos.py`, même style que `../cartes.py`) : plan de chaque vidéo, fil d'étapes propre à
chaque vidéo (1-2-3-+ ; 1-2), « FONCTION k » (vidéo 1, la voix dit « Première fonction ») ou « ÉTAPE k » (vidéo 2),
résumés (vidéo 1 : 3 lignes + bonus + « À suivre : naviguer entre tableaux de bord »). Apostrophes typographiques et
« Où : Aucun réglage, actif… » (double deux-points de R2 corrigé).

## Plages reprises (instants de la source, 476,76 s)

Bornes : diapositives d'origine mesurées image par image (écart à `fond.png` sur une bande gauche, 10 i/s), coupes de
voix dans les silences (`silencedetect` −45 dB, Whisper medium mot à mot). Tout est dans `monter.py` (`EXTRAITS`, `DEMOS`).

**Vidéo 1**
| Sortie | Image | Voix |
|---|---|---|
| 0:00 (+2,5 s de miniature) | plan (nouveau) | **nouvelle** `v1_ouverture` |
| fonction 1 | diapositives v1_p1 | 22,95-35,10 |
| démo exploration | 41,25-104,70 (son dès 40,90) | son d'origine |
| bon à savoir 1 | image 104,70 figée + bandeau | 35,20-40,75 |
| fonction 2 | diapositives v1_p2 | 105,45-118,70 |
| démo filtrage croisé | 124,15-186,45 (son dès 123,80) | son d'origine |
| bon à savoir 2 | image 186,45 figée + bandeau | 118,70-123,65 |
| carte des États | 187,00-189,10 (+ 0,5 s figée) puis 189,95-193,60 (+ gel), son coupé ; coupe sur le saut de curseur de la source (QA A1) | **nouvelle** `v1_etats` |
| fonction 3 | diapositives v1_p3 | 194,40-206,40 |
| démo filtres liés | 212,55-271,60 (son dès 212,25) | son d'origine |
| bon à savoir 3 | image 271,60 figée + bandeau | 206,40-212,00 |
| bonus | diapositives v1_bonus | **nouvelle** `v1_bonus` + 416,25-420,90 + 420,90-427,40 |
| démo bonus | 432,35-458,70 (son dès 432,10) | son d'origine |
| bon à savoir bonus | image 458,70 figée + bandeau | 427,45-431,90 |
| résumé | diapositives v1_resume | 459,40-466,75 + 469,95-472,70 (« …et Appliquer pour les gros tableaux de bord ») + 472,70-476,45 |

**Vidéo 2**
| Sortie | Image | Voix |
|---|---|---|
| ouverture | 241,70-248,90 (1re image tenue 3,05 s, dernière tenue pendant la question : « Meilleurs produits » filtré sur TX), puis plan (nouveau) | 41,00-42,95 (« Voici « Pilotage commercial ». ») + son d'origine (« Je descends jusqu'à la carte et clique sur le Texas. Le filtre État passe au Texas. ») + **nouvelle** `v2_ouverture` à partir de « Comment ouvrir… » |
| étape 1 | diapositives v2_e1 | **nouvelle** `v2_etape1` + 273,90-284,40 |
| démo destination personnalisée | 290,95-360,35 (son dès 290,65) | son d'origine |
| bon à savoir 4 | image 360,35 (onglet « Avis ») figée + bandeau | 284,40-290,35 |
| étape 2 | diapositives v2_e2 | **nouvelle** `v2_etape2` + 362,65-373,25 |
| démo carte de lien | 378,75-414,00 (son dès 378,45) ; son coupé 399,55-404,20 | son d'origine + **nouvelle** `v2_retour` à 399,82 |
| bon à savoir 5 | image 414,00 figée + bandeau | 373,25-378,20 |
| résumé | diapositives v2_resume | **nouvelle** `v2_resume` + 472,70-476,45 |

Retirés : ouverture d'origine (plan des six fonctions, Claire), « La carte des États est réglée de la même façon… Elle
va nous servir. », « Quatrième / Cinquième / Sixième fonction », « Un clic, et Claire retrouve… », le résumé d'origine
sauf ses deux bouts réutilisés, l'image d'onglet repassé à « Ventes » (360,4 s, écart 5 de l'audit A1).

## Répliques nouvelles (Clémence `i21CEl4V2LyRfaESBSjO`, `eleven_v4`, API REST, une génération chacune)

| id | texte | car. |
|---|---|---|
| v1_ouverture | Un chiffre vous étonne ? Creusons-le sans quitter le tableau de bord : exploration, filtrage croisé, filtres liés. Et en bonus, appliquer plusieurs filtres d'un coup. | 166 |
| v1_etats | J'ai réglé la carte des États de la même façon : un clic sur un État remplit le filtre « État ». | 93 |
| v1_bonus | Pour finir, un bonus : | 22 |
| v2_ouverture | « Pilotage commercial » est filtré sur le Texas. Comment ouvrir la fiche d'un produit d'un clic, puis revenir ? Deux étapes : une destination personnalisée pour l'aller, une carte de lien pour le retour. | 199 |
| v2_etape1 | Première étape : | 16 |
| v2_etape2 | Deuxième étape : | 16 |
| v2_retour | Un clic, et je retrouve « Pilotage commercial ». | 45 |
| v2_resume | En résumé : la destination personnalisée ouvre la fiche de l'élément cliqué ; la carte de lien ramène à la vue d'ensemble. | 122 |

**Crédits : 679 caractères envoyés, 8 générations, aucune relance** (test d'abord sur `v1_etats`). Compteur du compte
partagé : 119 902 avant, 122 782 à la fin (+2 880 : d'autres sessions générent en parallèle). Plafond 800 respecté.
Glossaire : `glossaire.py verifier script_nouveau.json storyboard_nouveau.json --ecran travail/en_deux/ecran` →
**0 bloquant** (`glossaire_nouveau.md` ; écran capté par `moteur.js --debug --explore` sur Metabase v0.65.9.2, 1 654 libellés).

**`v2_ouverture` : 1re phrase non utilisée.** Le « P » initial de « Pilotage » est mal prononcé : Whisper medium entend
« Quillottage commercial » même avec 1 s de silence devant, alors que « Pilotage commercial » isolé de la voix d'origine
est reconnu. Plutôt que de régénérer, la phrase est remplacée par « Voici « Pilotage commercial ». » de la voix d'origine
(41,00-42,95) et le clip nouveau est pris à partir de « Comment ouvrir… ». Entre les deux, le choix du Texas est **montré**
avec sa voix d'origine (241,70-248,90, correction QA A4) : « Le Texas est toujours choisi » (1:28) renvoie donc à
quelque chose de vu. 46 caractères payés non utilisés.

## QA indépendante (sous-agent Opus 5.5, effort high, sans connaître mes conclusions) : `qa/QA.md`
0 bloquant, 4 « à corriger », 11 mineurs. Corrigés sans nouvelle génération ElevenLabs :
| Constat | Correction |
|---|---|
| A1 — V1 : le curseur saute deux fois pendant la phrase sur la carte des États (défaut de la source) | passage coupé en deux (187,00-189,10 + 0,5 s figée, puis 189,95-193,60) : le curseur est au même endroit de part et d'autre |
| A2 — clic audible après « Pour finir, un bonus : » et « Deuxième étape : » | claquement dans les derniers échantillons des deux fichiers ElevenLabs, que `silencedetect` prenait pour de la parole : fin de parole détectée par fenêtres de 10 ms en ignorant les bruits < 40 ms, fondu de sortie de 20 ms |
| A3 — 1re syllabe tronquée (« Voici », « Ce réglage ») | `son_avant` 0,20 → 0,35 s |
| A4 — V2 : « Le Texas est toujours choisi » renvoie à un choix jamais montré | l'ouverture montre le clic sur le Texas (241,70-248,90, voix d'origine) |
| M1 — bandeau « Bon à savoir » 0,3 s seul sur la diapositive suivante | le bandeau s'efface avant le fondu |
| M9 — crête vraie −0,45 dBTP | limiteur à −1,5 dBFS : crête −1,1 / −2,3 dBFS |
Laissés (mineurs) : M2 respiration de 0,9-1,0 s avant les démos ; M3 infobulle « Gizmo » sous le 2e « Bon à savoir » (le
curseur est dessus dans la source) ; M4 ligne de tableau à moitié sous le bandeau ; M5 3,9 s sans voix après le retour
par la carte de lien ; M6 libellés « Carte de lien » / « Cartes de lien » ; M7 « sans quitter le tableau de bord » alors
que l'exploration ouvre une nouvelle question (on y revient par la flèche) ; M8 défauts hérités de la source (page vide
52 s, éclair 61 s) ; M11 « Nouvembre » (Whisper).

## Contrôles
- **Image** : planches à 1 image / 3 s des deux vidéos ; planches des passages corrigés (ouverture de V2, carte des
  États) ; planches d'habillage ; vignettes de miniature imposées (menu d'exploration 38,5 s ; panneau « Aller vers une
  destination personnalisée » 46,0 s).
- **Voix** (Whisper medium sur les vidéos finales) : tout le texte, dans l'ordre ; respiration de 0,9 à 1,6 s à chaque
  jonction ; aucun blanc de plus de 4 s.
- **Calage voix / gestes** : inchangé dans les démos (image et son de la même plage de la source ; `son_avant` avance
  seulement le son de 0,3-0,35 s sur le fondu d'entrée pour ne pas couper la 1re syllabe).
- **Sonie** : −16,1 / −16,0 LUFS ; stéréo, 1920×1080, 30 i/s.
- **Fin** : carte commune 1,7 s après la dernière parole (`habiller.py --mode contenu`), même fin de texte avant / après.

## Refaire
```bash
git show 8205e4c^:videos_fr_entreprise/_refontes/interactive-dashboards-in-depth/video.mp4 > travail/en_deux/livree.mp4
P=projets/interactive-dashboards-in-depth/en_deux
python3 $P/diapos.py && python3 $P/monter.py extraire && python3 $P/monter.py specs && python3 $P/monter.py rendre
# puis gain vers −16 LUFS (ffmpeg volume + alimiter) et habiller.py --mode contenu --vignette 38.5 / 46.0 (titres ci-dessus)
```
`outils/montage/remonter.py` : nouvelle option générique `son_avant` (le son d'un passage commence avant sa 1re image).

## Rôles
Chef d'orchestre (Opus 5.5) : analyse, texte, montage. QA indépendante : sous-agent Opus 5.5, effort high (325 k jetons, 13 min).
