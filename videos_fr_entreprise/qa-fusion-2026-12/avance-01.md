# QA fusion — Avancé 01 « Metabase et votre base : SQL, cache, modèles et transformations »

Branche `claude/qa-fusion-avance-01` (depuis `claude/serene-tesla-vimxdx`, cf60133). Fichier corrigé **en place, même nom** :
`videos_fr_entreprise/3-avance/01 - Metabase et votre base - SQL, cache, modèles et transformations.mp4`.
Scripts, specs, transcriptions et mesures : [`avance-01/`](avance-01/) (chaîne complète : [`rejouer.sh`](avance-01/rejouer.sh)).

**Verdict : corrigée.** 1 bloquant (trouvé par la relecture indépendante) et 16 moyens corrigés ; 1 moyen seulement
atténué (cadrage du zoom sur « Created At », non rattrapable sans nouveau rendu) ; mineurs laissés (liste plus bas).
Durée **407,00 → 426,97 s** (6:47 → 7:07), à reporter par le chef d'orchestre. ElevenLabs : **0 crédit** (aucune
génération : la phrase fautive a été coupée, pas régénérée). Aucune reprise Metabase. Aucun outil de `outils/` modifié.

## Mesures avant / après

| | Avant (fusion cf60133) | Après |
|---|---|---|
| Durée | 407,00 s (12 210 images) | 426,97 s (12 809 images) |
| Format | 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz stéréo | identique |
| Sonie intégrée | −16,4 LUFS (crête −4,4 dBFS) | −16,4 LUFS (crête −4,4 dBFS) |
| Miniature d'ouverture (2,5 s) | logo officiel, titre « Comment Metabase interroge votre base » | identique (écart ≤ 0,17 niveau, réencodage) |
| Fin animée (3,2 s) | 2,8 dernières s identiques au clip commun (écart 0,00), fondu 0,4 s | identique (écart 0,00 image par image depuis la fin) |
| Dernière parole → fondu de fin | « À bientôt ! » finit à 403,48 s, fondu à 403,80 s (+0,32 s) | 423,44 → 423,80 s (+0,36 s) |
| Trajets TRAVERSÉE / RAPIDE (`vitesse_curseur.py --fps 10`) | 22 (dont un saut de 1 273 px en une image, pointes jusqu'à 12 700 px/s) | 16, tous continus : trajets recomposés à 1 000-1 175 px/s de moyenne, pointe ≤ 1 570 px/s ; 1:54,4 = dézoom recalculé (le curseur suit le zoom) ; 5:19-5:20 et 6:18,6 = ralentis par images répétées (A5 ×2,69 ; Studio ×2,85), pointe 1 800-2 900 px/s sur 0,1 s, moyenne ≤ 1 200 px/s |
| Silences de plus de 5 s | aucun | aucun |

## Méthode

1. **Vidéo regardée en entier** : 28 planches à 2 i/s (6×5 vignettes), bandes à 10 et 30 i/s sur chaque passage relevé,
   images pleine résolution du Studio de données et des libellés cités. Transcription Whisper `medium` (fr) complète
   avant ([`transcription_avant.txt`](avance-01/transcription_avant.txt)) et après ([`transcription_apres.txt`](avance-01/transcription_apres.txt)),
   relue phrase par phrase contre les planches.
2. **Retrouver les instants d'A5** : cette vidéo est la refonte de la vidéo d'**avant** les audits (blob `21db394`, sans
   miniature) ; A5 avait travaillé sur la même vidéo habillée (blob `6bab512`, = source + 2,5 s de miniature, vérifié à
   0,05 niveau près). La nouvelle vidéo est une sous-suite des images de la source (coupes de blancs) : correspondance
   image par image (`vignettes.py` + `aligner.py`, vignettes 64×36, compensation de luminosité −1,32 niveau), puis
   `recaler_specs.py` ramène la spec A5 (`audits/3-avance/specs/01.json`) à l'horloge de la nouvelle vidéo. Contrôle
   (`verifier_trajets.py`) : le gabarit du curseur retrouve le curseur en a sur l'image t0 et en b sur l'image t1 des
   8 trajets d'A5 (écart 0 px). Le suivi complet ([`suivi_avant.txt`](avance-01/suivi_avant.txt)) et
   `proposer_ralentis.py` ([`prop.json`](avance-01/prop.json)) retrouvent les mêmes trajets, plus ceux du Studio de données.
3. **Coupes de blancs** : `continuite.py` vérifie que **chaque** passage image i−1 → i de la partie remontée (0:02-5:11)
   existe tel quel dans la source (blocs de 30 px, bruit médian 0,9, 99ᵉ centile 1,6). Un `aligner_dp.py` (programmation
   dynamique) a été essayé puis écarté : à 32×18 il « avale » de petits tracés de texte et signale de faux contenus retirés.
   **Limite** : ce test voit les sauts d'animation, pas un insert devenu trop court (le bloquant ci-dessous, trouvé par la
   relecture indépendante, est fait de passages naturels de part et d'autre de deux coupes).
4. **Corrections** sur la vidéo rendue, en deux passes (la 2ᵉ après la relecture indépendante, repartie de la vidéo livrée) :
   - `pretraiter.py` (en YUV 4:2:0 brut, sans conversion RGB) : dézoom recalculé à la place de l'insert du schéma,
     2 images remplacées, phrase redondante coupée ;
   - `outils/montage/figer_ralentir.py`, spec [`spec_passe2.json`](avance-01/spec_passe2.json) (instants de la vidéo
     prétraitée) : 16 ralentis, 19 gels, 11 trajets recomposés **avec `"sprite": "curseur"`**, durées allongées pour une
     pointe ≤ 1 600 px/s ; voix découpée aux silences et recalée, jamais ralentie (`ancres_fin` sur « On clique sur
     exécuter maintenant ») ;
   - `freezeframes` (1 image parasite) et `tpad` (dernière image du clip de fin) : voir `rejouer.sh`.
   Chaque trajet relu sur une ligne de vignettes pleine résolution centrées sur le curseur (`vignettes_trajets.py`).
5. **Relecture indépendante** : sous-agent QA (Opus, effort `high`) qui n'a vu que la vidéo de la passe 1 et la liste des
   contrôles ([`qa_independante.md`](avance-01/qa_independante.md)) ; ses constats sont traités dans la passe 2.

## Constats

Instants dans la vidéo livrée (avant) → dans la vidéo corrigée (après).

| Instant | Gravité | Constat | Correction |
|---|---|---|---|
| 1:44,9 → 1:54,5 | **bloquant** (QA indép.) | **flash du schéma sombre 0,53 s** au milieu d'un plan Metabase zoomé (éditeur graphique), puis Metabase revient dézoomé : la refonte a coupé 2,6 s d'un retour au schéma qui durait 3,2 s, il n'en reste qu'un éclair | les 16 images du schéma remplacées par un **dézoom recalculé** : recadrages progressifs du plan large qui suit (rectangle du zoom retrouvé par corrélation, ×2,08, score 0,98 ; 1 niveau d'écart avec l'image zoomée de départ) ; un seul curseur, enchaîné avec le zoom d'origine |
| 0:56,5 → 0:57,2 | moyen | éditeur SQL : **saut du curseur de 1 273 px en une image** (12 700 px/s), clics à 0,6 s (défaut corrigé par A5 sur l'ancienne version, revenu avec la refonte) | trajet recomposé 1,59 s (sprite), 2 gels de 0,3 s, gel d'arrivée déplacé après l'arrivée |
| 0:58,5 (après passe 1) | moyen | aller-retour parasite du curseur (316 → 763 → 317 px, 8 images, comme A5) ; cause : gel A5 posé sur l'image d'arrivée du trajet | gel déplacé de 0,13 s : il ne reste qu'une image, remplacée par la précédente |
| 0:58,7 → 1:01,2 | moyen | vers « Exécuter » : 999 px en 0,5 s (pointe 3 900 px/s) | trajet recomposé 1,46 s |
| 1:31,7-1:37,3 → 1:34,6-1:41,9 | moyen | éditeur graphique (Orders, Products, jointure, filtre) : traversée de 1 199 px en 0,3 s, 5 trajets de 0,2-0,5 s, clics à 0,5 s | 1 trajet recomposé, 5 ralentis ×1,3-2,3, 7 gels de 0,25-0,7 s |
| 1:46,9 → 1:56,6 | moyen | vers « Visualiser » : 1 246 px en 0,4 s ; le ralenti ×3 d'A5 s'arrêtait avant la fin du geste (3 dernières images à 200 px chacune, pointe 6 200 px/s) | **trajet recomposé 1,56 s** à la place du ralenti |
| 1:39,2 ; 1:51,2 ; 2:04,4 ; 2:06,4 | moyen | traversées de 480-1 250 px en 0,3-0,4 s (regroupement, « Voir ces enregistrements », barres) | 4 trajets recomposés (1,0-1,6 s), gels de 0,3 s |
| 1:56,9-1:59,8 ; 2:16,5 | moyen | menus « Fonctions de base » et colonnes : trajets de 0,2-0,3 s ; arrêt avant « Afficher le SQL » | 3 ralentis ×1,35-1,67, 3 gels |
| 2:42,6 ; 2:53,5 | moyen | référence des données, liste de valeurs : 347 et 251 px en 0,3-0,4 s | 2 ralentis |
| 2:45,5 → 3:00,4 | mineur (QA indép.) | titre transitoire « Champs dans undefined » (1 image, chargement de la page) | image remplacée par la suivante (« Champs dans Accounts ») |
| 3:30,8-3:34,1 → 3:47,2 | moyen (QA indép.) | « Les types de colonnes, les valeurs des champs, elle est distincte de la base où vivent vos données » : phrase soudée et redite (« La base de l'application est une base distincte… » 15 s avant) | **coupe de 3,30 s** (« elle est distincte… données » et sa surbrillance) sur image fixe (écart 0,6) et silence aux deux bords, fondus de son de 10 ms ; l'énumération s'arrête sur « …les valeurs des champs », pause 1,05 s, puis « En production… » ; pas de génération |
| 5:00,3-5:07,6 → 5:13,4-5:24,0 | moyen | modèles « Orders + People » : 707 px en 0,5 s puis 3 trajets courts | 1 trajet recomposé, 4 ralentis |
| 5:08,6-5:09,0 → 5:23,1-5:25,0 | moyen, **atténué** (QA indép.) | zoom « Created At » : le sous-menu de dates reste ouvert 0,35 s, les deux clics sont à 0,4 s ; **la ligne cliquée et le curseur sont sous le bord bas du zoom** (cadrage du rendu d'origine) | gel de 0,8 s sur le sous-menu (ouvert 1,2 s, clics espacés de 1,2 s) ; le cadrage reste (il faudrait refaire le rendu de ce passage) |
| 5:49,1 → 6:04,9 | moyen (QA indép.) | Studio : saut du curseur de 333 px en une image juste avant le zoom | trajet recomposé 0,55 s |
| 5:51,6-5:53,2 → 6:07,9-6:10,6 | moyen | **Studio de données (nouvelle partie, jamais corrigée)** : survol du SQL et montée vers l'onglet « Exécuter » : 738 et 957 px en 0,6 s (sous zoom ×1,7) | ralentis ×1,47 et ×2,17 |
| 5:54,3 → 6:11,7 | moyen | vers « Exécuter maintenant » : 1 145 px en 0,4 s (pointe 4 900 px/s), arrêt ≈ 0,3 s avant le clic ; voix « On clique sur exécuter maintenant » 1 s en avance sur le clic après la passe 1 (QA indép.) | trajet recomposé 1,55 s + gel 0,3 s ; voix calée sur sa fin (`ancres_fin`) : « maintenant » finit au clic |
| 5:59,6 → 6:18,5 | moyen | vers l'onglet « Paramètres » : 907 px en 0,4 s, arrêt 0,35 s | ralenti ×2,85 + gel 0,2 s |
| 6:03,43 → 6:23,4 | moyen | **flash d'une image** : page presque vide « Chargement… » entre « Paramètres » et la table `ventes_mensuelles` | image remplacée par la suivante |
| fin (après passe 1 et 2) | moyen | `figer_ralentir.py` perdait la dernière image du clip de fin (contrôle image par image depuis la fin décalé d'une image) | image rajoutée (`tpad`) : 2,8 dernières s = clip commun à 0,00 près |
| 0:00-0:02,5 | mineur | la miniature d'ouverture porte l'ancien titre « Comment Metabase interroge votre base » (titre YouTube : « Metabase et votre base : SQL, cache, modèles et transformations ») ; `miniatures/3-avance/01.png` aussi | non corrigé (consigne : miniature gardée telle quelle) ; au chef d'orchestre de décider |
| tout | mineur (QA indép. : moyen) | zooms de `composer.py` : transitions de 0,5-0,7 s avec flou de mouvement, partie visible 0,2-0,4 s (1:05, 1:54, 1:57, 2:21…) | non corrigé : réglage commun de la série (A5 et QA globale l'ont admis) ; un ralenti répéterait des images floues |
| 0:55-1:21 ; 1:31-2:18 | mineur | démonstrations Metabase en plein cadre sans zoom (texte ≈ 12 px), déjà noté par A5 ; éditeur graphique dense (≈ 1 clic/s, menus ouverts 0,6-1 s, sur l'énumération dite) | non corrigé (reprise nécessaire) |
| 2:39-2:43 ; 2:08 | mineur (QA indép.) | voix : « Quelle table existe, quelle colonne elle contienne » (accord), « diagramme en barre » | non corrigé (régénération pour un détail de grammaire non justifiée) |
| 1:04-1:08 ; 3:55-4:20 | mineur (QA indép.) | mascotte « boîte noire » et vignette du tableau de bord (contenu d'exemple en anglais) qui apparaissent d'un coup | non corrigé (montage d'origine) |
| 3:48,2 | mineur | point lumineux vers « Éditeur & SQL » légèrement accéléré (zone ×1,5 de la refonte) : seule discontinuité trouvée par `continuite.py`, invisible à vitesse normale | aucune |
| tout | mineur | image ≈ 1,3 niveau plus sombre que la source (passages `rgb24` de `refonte/monter.py`) ; miniature et fin non touchées | non corrigé (invisible, ≤ 2/255) ; cette QA n'ajoute aucun assombrissement (pré-traitement en YUV) |
| 6:43,4 → 7:03,4 | mineur | fondu de fin 0,32-0,36 s après « À bientôt ! » (réglage QA globale : 0,5-0,6 s) ; parole finie avant le fondu | non corrigé (fin animée gardée telle quelle) |
| 3:40,6 ; 5:36 ; 5:47 | mineur | « Ainsi, quand vous créez une question… » suit la phrase sur Postgres (noté par la refonte) ; « Mais il ne stocke rien » (simplification : la persistance des modèles existe, retirée exprès par la refonte) ; « studio de données » dit, l'écran montre « Transformation des données » (terme officiel `Data studio` = « Studio de données ») | non corrigé |

### Coupes de blancs (69 d'après la fiche de livraison ; 65 sauts relevés à l'image)
- [`coupes_relevees.json`](avance-01/coupes_relevees.json) : instant, instant dans l'ancienne vidéo, images retirées (1 à 202, 73,8 s au total).
- **Aucun saut d'animation** : `continuite.py` ne trouve qu'une transition sans équivalent naturel (le point lumineux de 3:48,2) ;
  les coupes tombent sur des images fixes, son à −100 dB ou silence numérique aux raccords.
- **Mais un temps d'affichage coupé** : à 1:44,9 la coupe a réduit un retour au schéma de 3,2 à 0,5 s (le bloquant). Les autres
  coupes à une frontière schéma ↔ Metabase laissent au moins 2 s de chaque plan (relecture indépendante).
- **Temps de lecture** : vérifié aux coupes qui touchent un geste (2:52,97 : 0,9 s de curseur posé avant l'ouverture du filtre
  « Gadget ») et aux sorties de tracés (0,5 s d'image fixe gardée par `monter.py`).
- Ancien blanc de 7,1 s noté par A5 (dessin de « Base de l'appli » et de la flèche « Métadonnées ») : ramené par la refonte à 3,9 s
  (3:09,9 avant, 3:24,4 après) pendant le tracé ; aucun silence de plus de 3,9 s hors fin.

### Voix
- Transcription complète, dans l'ordre, avant et après (seuls changements : la phrase coupée et des variantes de reconnaissance) ;
  « Réponse : synchronisation et analyse » (2:30,7) sautée par Whisper sur le fichier entier mais présente (transcription locale).
- Aucun « Merci », aucune version, YouTube, URL, offre Cloud, Pro / Enterprise. « La documentation de Metabase détaille chacun de ces
  processus » : sans URL. « En production, prévoyez une base séparée… de préférence Postgres » : conseil d'installation, admis en Avancé.
- Sonie par phrase : médiane −16,3 LUFS, une seule phrase à plus de 2 LU (« Nom, description, type de colonne », −19,9 : énumération).
- Synchronisation relue phrase par phrase : chaque élément du schéma et chaque geste tombent sur leur phrase, Studio compris
  (exécution réelle pendant « Metabase lance la requête… », cible sur « Sa cible… », table ouverte sur « Une question la lit… »).

### Terminologie
- `glossaire.py verifier` sur le texte dit (script d'origine + 7 répliques refaites + 12 nouvelles,
  [`glossaire_rapport.md`](avance-01/glossaire_rapport.md)) : les « bloquants » sont « Query builder » rendu par « éditeur graphique »
  (convention de toute la série, libellé absent de l'écran) et des appariements par instant avec des répliques anglaises retirées
  par la refonte (« Model persistence », « Based on ») : aucun vrai écart. Aucun texte nouveau.
- Libellés cités, vus à l'écran : « Afficher le SQL » (infobulle du bouton `>_`), « Voir ces enregistrements » (menu), « Exécuter
  maintenant », « Transformation des données », table `ventes_mensuelles` ; « Studio de données » = terme officiel (`Data studio`).

### Image
- Logo (`maj_debutant/qa-globale/logos.py` à 2 i/s + lecture à l'image) : miniature = motif officiel ; grilles partielles à 1:10-1:17 =
  logo réel de l'en-tête de Metabase ; fin = clip commun. Aucun faux logo.
- Studio de données (5:46-6:05) : aucune icône diamant, aucune fonction payante cliquée, aucun écran d'administration ouvert (le lien
  « Paramètres » de la barre latérale et le propriétaire « Admin Démo » sont seulement visibles). Dates « avril 1, 2025 », titre
  « Ventes Mensuelles » : écarts connus de la refonte.
- Après correction : pas de double image, de flash, de page vide, de bulle d'URL ni de curseur fantôme (11 trajets relus image par
  image : une flèche ou une main nette seule).

## Exactitude
Propos justes et conformes à l'écran : Metabase envoie la requête et ne stocke pas les données ; SQL natif opaque pour Metabase ;
éditeur graphique traduit en SQL ; synchronisation (structure), analyse (échantillons, désactivable), métadonnées dans la base de
l'application ; cache des seuls résultats, dans la base de l'application ; modèle = question enregistrée, ne stocke rien, requête
relancée à chaque fois (« une sorte de vue ») ; transformation = requête SQL qui écrit une vraie table dans votre base, à la demande,
planifiée ou incrémentale, exécutée pour de vrai dans le Studio de données. Aucune fonction inventée (relecture indépendante : idem).

## QA indépendante
Sous-agent Opus (`high`), vidéo de la passe 1 seule, rapport complet : [`qa_independante.md`](avance-01/qa_independante.md).
Trouvé : 1 bloquant (flash du schéma à 1:53,8 de la passe 1) et 6 moyens (Created At hors cadre, saut de 333 px à 6:05,6, geste vers
« Visualiser », trajets à 1 200-1 300 px/s, zooms brusques, phrase soudée) + 13 mineurs. Traités dans la passe 2 : bloquant corrigé ;
saut, « Visualiser », phrase, « undefined », voix en avance sur « Exécuter maintenant » corrigés ; trajets allongés à la règle 7 du
dépôt (pointe ≤ 1 600 px/s ; le relecteur demandait ≤ 600 px/s, plus strict que la règle) ; Created At atténué ; zooms laissés
(réglage de la série). Vérifié sans défaut par le relecteur : format, sonie, miniature, logos, fin, mentions, exactitude.

## Écarts restants
- Mineur : 5:19-5:20 et 6:18,6, ralentis par images répétées un peu saccadés (pointe 1 800-2 900 px/s sur 0,1 s) ; le trajet recomposé de 6:18 a été refusé par `proposer_ralentis.py` (curseur mal repéré sous le zoom).
- Moyen atténué : 5:23-5:25, sélection de « Created At » et du préréglage hors du cadre du zoom (rendu d'origine).
- Mineurs du tableau (ancien titre sur la miniature, zooms rapides de la série, démonstrations sans zoom, deux fautes de la voix,
  fondu de fin à +0,36 s, ≈ 1,3 niveau plus sombre).
- Durée à reporter dans `playlists.json`, `PLAYLISTS.md`, `README.md` : **426,97 s (7:07)** au lieu de 407,00 s (6:47).

## Pour le RETEX
1. **Une refonte faite sur la vidéo d'avant les audits fait revenir tous les défauts corrigés par l'audit** : partir de la dernière
   version auditée, ou rejouer ensuite les specs de l'audit. Ici les specs A5 se sont recalées exactement grâce à la correspondance
   d'images (la remontée est une sous-suite de la source) : `aligner.py` puis `recaler_specs.py`, contrôlés par le gabarit du
   curseur en a / b.
2. **Couper des blancs peut détruire un plan court** : un insert (retour au schéma de 3,2 s entre deux plans Metabase) réduit à 0,5 s
   devient un flash. Garder une durée minimale par plan (≥ 2 s) en plus du temps de lecture ; vérifier la durée de chaque plan après
   coupe, pas seulement la continuité des raccords.
3. **Un dézoom manquant se recalcule** à partir du plan large qui suit : le plan zoomé de `composer.py` est un recadrage agrandi du
   plan large ; le rectangle se retrouve par `matchTemplate` multi-échelle (score 0,98), puis recadrages progressifs. Travailler en
   YUV 4:2:0 brut (plan par plan) évite l'assombrissement des allers-retours RGB.
4. Contrôler des coupes sans le plan de coupe : chaque passage i−1 → i de la remontée doit exister dans la source (`continuite.py`) ;
   plus fiable qu'un alignement par programmation dynamique, qui « avale » un petit tracé de texte plutôt que payer une coupe.
5. Nouvelle partie filmée en fenêtre avec zoom ×1,7 : des gestes de 0,7 s en px CSS deviennent des traversées de 900-1 150 px en 0,4 s
   à l'écran ; régler `dur` d'après la taille **à l'écran**, ou passer `vitesse_curseur.py` sur le rendu avant de livrer.
6. `figer_ralentir.py` : (a) il peut perdre la dernière image (somme des gels arrondie) : recontrôler une vidéo qui finit par le clip
   commun **image par image depuis la fin**, `tpad` règle le cas ; (b) un gel posé exactement sur l'image d'arrivée t1 d'un trajet
   produit l'aller-retour parasite du curseur (A5 passe 2, revenu ici) : poser le gel quelques images après t1 ; (c) un ralenti par
   images répétées qui ne couvre pas la fin d'un geste rapide laisse des sauts : préférer un trajet recomposé dès 1 000 px.
7. `freezeframes` ne remplace que par une image **antérieure** (`replace` < `first`) et a deux entrées : chaîner par `-filter_complex`.

## Fichiers ([`avance-01/`](avance-01/))
`rejouer.sh` (chaîne complète), `pretraiter.py`, `spec_passe2.json` (spec livrée), `spec_passe1.json` (1ʳᵉ passe, pour mémoire),
`a5_recale.json`, `prop.json`, `coupes_relevees.json`, `continuite_sortie.txt`, `suivi_avant.txt`, `suivi_apres.txt`,
`transcription_avant.txt`, `transcription_apres.txt`, `glossaire_rapport.md`, `qa_independante.md` ; scripts `vignettes.py`,
`aligner.py`, `aligner_dp.py` (écarté), `continuite.py`, `raccords.py`, `recaler_specs.py`, `verifier_trajets.py`,
`vignettes_trajets.py`, `bande.py` (copie de la QA globale).
