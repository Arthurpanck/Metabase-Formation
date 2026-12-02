# A1 — Audit de « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (R1)

Fichier livré : `videos_fr_entreprise/_refontes/expressions-personnalisees/video.mp4`, **391,17 → 427,13 s** (7:07),
1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz mono, −16,3 LUFS.
Branche : `claude/audit-a1-r1-r2`, à partir de `claude/clever-brahmagupta-epk2hx` (0ba4be7), avec la fusion de
`claude/refonte-r1-expressions`. Les instants « livrée » sont ceux de la vidéo de R1 (391,17 s), les instants « sortie »
ceux de la vidéo corrigée.

**Verdict : corrigé.** Les corrections portent sur :
- la lisibilité ;
- le curseur trompeur ;
- la réplique sur les dates ;
- l'introduction ;
- le « ET » de deux filtres : il est maintenant **montré**. Une 2ᵉ livraison a refilmé ce passage de la partie 3 (voir
  « Reprise de la partie 3 »). On clique sur « Visualiser », et le tableau filtré reste affiché ≈ 8 s, zoomé sur les deux
  filtres, Total et Quantity.

## Méthode
- **Vidéo regardée en entier** :
  - planches à 2 images/s (40 planches) ;
  - transcription Whisper `medium` complète, avant et après ;
  - bandes à 4-10 images/s sur chaque passage douteux.
- **QA indépendante** : un sous-agent Opus 5.5 (`high`) a fait la QA de la version finale sans connaître mes constats
  (rapport complet : [`audit/qa_independante.md`](audit/qa_independante.md)). La QA de R1 n'avait porté que sur sa 1ʳᵉ
  version.
- **Mesure du curseur (règle 7)** :
  - suivi `outils/analyse/vitesse_curseur.py` à **10 images/s** sur toute la vidéo ;
  - gestes du scénario relevés par le moteur factice `maj_debutant/audit-a/mesure/gestes.js` (69 clics, 173 gestes) ;
  - propositions de `outils/analyse/proposer_ralentis.py --recomposer`, hors transitions des 8 zooms ;
  - chaque proposition vérifiée à l'image (bandes 4-5 i/s).
- **Correction** : `outils/montage/figer_ralentir.py` (spec : [`audit/spec.json`](audit/spec.json)). La voix est
  découpée aux silences : chaque morceau garde son mot sur son geste.
- **Coupe de la réplique sur les dates** : script [`audit/couper_dates.py`](audit/couper_dates.py), appliqué avant
  la spec.
- **Logo** : détecteur `maj_debutant/qa-globale/logos.py` à 2 images/s.

## Passages relevés et décision
Tableau complet, geste par geste, mesuré avant et après sur la vidéo :
[`audit/mesures_avant_apres.md`](audit/mesures_avant_apres.md).

Bilan : **31 ralentis** (×1,26 à ×3), **19 trajets recomposés**, **33 images figées** de 0,2 à 0,8 s avant un clic,
plus **1 image figée de 5,6 s** pour la nouvelle réplique.

| Passage (livrée) | Geste | Avant | Décision | Après (sortie) |
|---|---|---|---|---|
| 215,5-219,3 | filtre « Total supérieur à 100 » : colonne, opérateur, « Supérieur à », valeur, « Ajouter un filtre ». Pas de zoom. | 4 clics en 2 s (216,3 / 216,9 / 217,4 / 217,8) ; menu de l'opérateur ouvert **≈ 0,3 s** ; trajets de 313 et 378 px en 0,3-0,4 s (pointe 2 870 px/s) | 3 ralentis ×1,7-1,8 ; 4 images figées (0,3-0,4 s) | 229,5-235,6 : menu de l'opérateur ouvert **≈ 1,3 s**, le curseur descend jusqu'à « Supérieur à » ; ≥ 0,9 s entre deux clics |
| 220,4-223,7 | même suite pour « Quantity supérieur à 4 » | 5 clics en 3,2 s ; 277 px en 0,2 s | ralentis ×2,3 et ×1,5 ; 4 images figées (0,3-0,8 s) | 237,4-242,5 : ≥ 0,8 s entre deux clics |
| 122,4-126,4 | réglages de la colonne : en-tête, roue, « Style », « Pourcentage » | 4 clics en 2,7 s ; 344 px en 0,2 s | ralentis ×1,3-2,3 ; 3 images figées | 133,0-138,4 |
| 278,6-292,4 | agrégations : « + », « Expression personnalisée », nom, « Terminé » (×2) | 1 087 px en 0,5 s (pointe 5 560) ; 756 px en 0,3 s ; 697 px en 0,2 s | 2 ralentis, 3 trajets recomposés (0,8-0,9 s), 5 images figées | 300,7-318,0 |
| 297,2-302,0 | style « Pourcentage » du taux global | 4 clics en 2,4 s ; 578 px en 0,3 s | 1 trajet recomposé, 3 ralentis ×2,3, 4 images figées | 323,4-332,3 |
| 307,7-311,6 | « + Nouveau » → « Question » → Sample Database → Products | 4 clics en 3,3 s ; 1 099 px en 0,7 s (pointe 3 830) | 2 trajets recomposés (0,8 et 1,2 s), 1 ralenti, 3 images figées | 337,9-343,9 |
| 327,2-331,3 | « Résumer », « Category », « Visualisation », « Barres » | 4 clics en 2,7 s ; 1 165 px en 0,6 s (pointe 4 940) | ralentis ×3 et ×1,45, 1 trajet recomposé, 3 images figées | 361,0-369,6 |
| 74,2 ; 95,4 ; 107,5 ; 109,8 ; 135,5 ; 237,1 ; 268,7 ; 330,9 | sauts du curseur (≥ 359 px en 0,1 s ; jusqu'à 6 600 px/s) | — | trajets recomposés (0,8-1,25 s, avec accélération et freinage) | hors zoom, plus aucun saut de plus de 300 px en une image (restent 3 petits bonds de 270-290 px dans les menus, 6:04-6:07) |
| **249,5-253,5** | **curseur trompeur** (relevé par la QA). Voix : « Voici des commandes de moins de 100, gardées grâce à leur quantité ». Le curseur s'arrête 1,1 s sur la ligne 10 (Total **102,8**, Quantity **2**), qui contredit la phrase. | ligne 23 (56,49 ; 5) → ligne 10 → ligne 8 (63,32 ; 7) | trajet recomposé de 2,77 s, de la ligne 23 directement à la ligne 8, même durée (la voix ne bouge pas) | 4:32-4:35 : le curseur glisse de la ligne 23 à la ligne 8 ; plus de surbrillance sur la ligne 10 |

**Laissés tels quels :**
- trajets pendant les **zooms** ×1,7 de l'éditeur : le curseur y paraît 1,7 fois plus rapide, et ce sont des
  repositionnements pendant la saisie (exemple : 304,5 s de sortie, vérifié à 10 i/s) ;
- petits trajets de moins de 170 px dans un menu ouvert, avec la voix qui nomme la cible.

**Seconde passe du proposeur** sur la sortie : il propose encore 32 ralentis légers (+9 s). Ce sont surtout des pointes
mesurées sur une seule image, sur des trajets qui durent déjà 0,9-1,2 s (effet des images répétées du ralenti), et des
sauts de 100-170 px. Je ne les ai pas faits : ils sont lisibles, et les faire allongerait encore la vidéo.

## Corrections de contenu (constats de la QA indépendante)
| Constat | Décision | Résultat |
|---|---|---|
| 361-368 s (livrée) : réplique b7 « Et les dates ? Pas de formule : regroupez par mois… » et 6ᵉ puce de la diapositive « Bonnes pratiques ». Elle ne dit pas que les expressions construisent des dates, mais elle remet les dates dans la seule vidéo où l'utilisateur n'en veut pas, et rien ne l'illustre. | **coupée** : images 10823-11045 et son correspondant retirés ; la dernière image sans la puce (10822) est tenue 0,4 s. Le fondu vers « À retenir » (images 11046-11053) partait de la diapositive avec la puce : la part de la puce y est remplacée par la diapositive sans puce, au prorata de l'opacité mesurée image par image. | sortie 395,8-401 s : 5 puces, puis « À retenir » ; pause de 0,97 s entre « …modèle ou une métrique. » et « En résumé » ; aucune puce sur les dates, même pendant le fondu |
| L'introduction ne dit pas que la colonne personnalisée se réutilise dans un graphique, un filtre ou un résumé. L'introduction de l'ancienne 03 le disait, et la demande est de la reprendre. | **nouvelle réplique**, dite sur la carte « 1 Colonne personnalisée », image figée 5,6 s à 42,6 s (livrée) : **« Elle s'utilise ensuite comme les autres colonnes : dans un graphique, un filtre ou un résumé. »** | sortie 42,85-48,05 s ; Whisper l'entend « Elles s'utilisent ensuite comme les autres colonnes, dans un graphique, un filtre ou un résumé. » (homophone) |
| Curseur sur une ligne qui contredit la voix (249,5-253,5 s) | trajet recomposé (voir le tableau plus haut) | corrigé |
| Menus ouverts moins d'1 s (215,5-217,5 ; 221,5-222 ; 308,5-311,7 ; 314-315,2) | ralentis et images figées (voir le tableau plus haut) | corrigé |

Nouvelle réplique : Clémence (`i21CEl4V2LyRfaESBSjO`), `eleven_v4`, API REST
(`outils/doublage/generer_voix_api.py --seul 1`), **1 génération, 93 caractères**, aucune relance. Clip :
[`audit/clips/i8b_usages.mp3`](audit/clips/i8b_usages.mp3). Glossaire : `glossaire.py verifier` à **0 bloquant**.
La réplique ne cite aucun libellé d'interface, donc pas de contrôle `--ecran` (les captures de R1 ne sont pas dans le
dépôt).

## Reprise de la partie 3 : montrer le « ET » (2ᵉ livraison)
Demande du chef d'orchestre, à la suite de ce rapport : refilmer le passage pour qu'on voie réellement le « ET » de deux
filtres.
- **Prise partielle**. Metabase v0.65.8 (`mirror.gcr.io/metabase/metabase:latest`, la même version que la prise de R1).
  Avant la prise : compte neuf et `preparer_donnees.py --reset`. On rejoue les scènes `colonne`, `ecrire` et `filtre` sur
  une copie du projet (`travail/audit-a1/proj`, non commitée). Scène modifiée :
  [`audit/prise_et_scenes.js`](audit/prise_et_scenes.js). Après f3 :
  - clic sur « Visualiser », puis le tableau filtré ;
  - pendant « …qui remplissent les deux conditions », survol de Total puis de Quantity sur la même ligne (158,42 ; 7) ;
  - retour par « Éditeur » ;
  - f5 refait avec des gestes posés sur les mots : croix à « supprimons-les », « Filtre » au mot « Filtre ».

  La suite (f6…) n'est pas refilmée.
- **Rendu du passage** : `composer.py --debut 223.5 --fin 241.5`, avec un zoom ×1,5 sur le tableau entre 226,4 et
  234,0 s, centré pour garder les deux pastilles « Total est supérieur à 100 » et « Quantity est supérieur à 4 », Total
  et Quantity ([`audit/prise_et_zooms.json`](audit/prise_et_zooms.json)). Un premier centrage coupait la 1ʳᵉ pastille ;
  il a été corrigé.
- **Raccords** ([`audit/raccorder_et.py`](audit/raccorder_et.py)) :
  - **A**, 4:03,5 : fermeture du popup « Quantity ». Images identiques des deux côtés : aucun pixel n'y diffère de plus
    de 40 niveaux de gris ;
  - **B**, 4:19,8 : menu des colonnes défilé, curseur sur « User ». Même image, curseur décalé de 6 px. Raccord vérifié
    à 10 i/s, sans saut visible.
- **Voix** :
  - f4 et le début de f5 sont repris de la voix d'origine de R1, coupés aux silences et posés sur les gestes ;
  - le son est coupé à 243,25 s, dans le silence avant « Mais » ;
  - une seule réplique ajoutée, **« On visualise. »**, dite au clic sur « Visualiser » : 1 génération, 13 caractères,
    glossaire à 0 bloquant, reconnue par Whisper. Sans elle, il restait 7,2 s sans voix.
- **Règle 7 sur le passage** : deux trajets ralentis, vers la cellule Total (×2) et vers « Éditeur » (×1,6)
  ([`audit/spec_et.json`](audit/spec_et.json)). Mesure après : 809 px en 0,8 s (dans le zoom ×1,5) et 1 060 px en 1,0 s.
  Clics espacés de 0,9 s au moins.
- **Résultat** :
  - tableau filtré visible de 4:05,5 à 4:14,5 (≈ 9 s), dont ≈ 7 s zoomé : chaque ligne a plus de 100 de total et plus de
    4 articles ;
  - Whisper : « On visualise. Mais deux filtres se cumulent. Metabase ne garde que les commandes qui remplissent les deux
    conditions. C'est un ET. Pour un OU, supprimons-les. Puis Filtre. Expression personnalisée. » ;
  - durée 421,80 → 427,13 s, −16,3 LUFS, aucun tic.

## Contrôles
- **Demande de l'utilisateur, point par point :**
  - introduction de l'ancienne 03 (calculer, si-alors, texte, filtrer ou résumer ; « ce n'est pas une agrégation » ;
    maintenant aussi « dans un graphique, un filtre ou un résumé ») : **oui** ;
  - illustration de l'ancienne 02 (taux de remise Discount / Subtotal en pourcentage, filtre OU, Share par Category en
    barres) : **oui**, y compris le ET, désormais montré (tableau filtré après « Visualiser ») ;
  - zoom sur la bonne façon d'écrire (partie 2, 134-201 s livrée, entièrement zoomée : autocomplétion, aide de `case`,
    crochets, erreur sans guillemets, ordre des conditions, Auto-format) : **oui**, c'est le meilleur passage ;
  - **aucun calcul de date**, et rien qui dise que les expressions servent aux dates : **oui**. La remarque b7 est
    retirée. Le mot « date » n'est plus prononcé : dans Whisper de la sortie, aucune occurrence de « date » ;
  - **aucune URL** dite ou montrée : **oui** ;
  - rien d'inutile : oui, après le retrait de b7.
- **Voix** :
  - aucun blanc de plus de 5,3 s (`silencedetect` −45 dB : 4,3 s à 3:52 et 5,2 s à 3:59-4:04, pendant l'ajout du filtre
    Quantity puis le clic sur « Visualiser », avec les gestes visibles) ;
  - calage voix / gestes vérifié par la QA (« Tab pour valider » 80,0 s, « Colonne inconnue » 169,4 s…) ;
  - aucun « tic » (`maj_debutant/qa-globale/clics.py` : 0) ;
  - aucune mention de version, de nouveauté, de YouTube, d'offre Cloud ou d'administration ;
  - aucun « Merci d'avoir regardé ».
- **Terminologie** : libellés vérifiés à l'écran par la QA (« Colonne personnalisée », « Expression personnalisée »,
  « Mettre à jour », « Auto-format », « Navigateur de fonctions »…) ; nouvelle réplique à 0 bloquant.
- **Valeurs** vérifiées à l'image : 12,2 % et 4,6 % (diapositive), 12,68 %, taux global 0,44 / 0,72 / 1,46 %, 38 %,
  Gizmo 45,1 %.
- **Logo** : toutes les grilles relevées par le détecteur (carte de titre, cartes de section, « Bonnes pratiques »,
  « À retenir ») ont le vrai motif `..o.. / xooox / xxoxx / xoxox / xooox / ..o..`. Les grilles « toutes pâles »
  relevées par le détecteur sont des images de fondu.
- **Début et fin** :
  - première image utile, voix à 0,32 s ;
  - fin **0,55 s** après « À vous de jouer ! » (dernier son au-dessus de −45 dB à 426,55 s, fin à 427,13 s) ;
  - aucun renvoi vers une autre vidéo.
- **Format** :
  - 1920×1080, 30 i/s, yuv420p, AAC 48 kHz mono ;
  - pistes image 427,133 s et son 427,114 s ;
  - **−16,3 LUFS** intégrés.
- **Transcription** de la sortie (Whisper `medium`, 196 segments) : toutes les répliques sont dans l'ordre, la nouvelle
  réplique comprise, et b7 est absente.

## Écarts restants
1. **Numérotation du plan.** La diapositive « Trois endroits » numérote 1 Colonne, 2 Filtre, 3 Agrégation, et les cartes
   de section numérotent 1 Colonne, 2 Bien écrire, 3 Filtre, 4 Agrégation. C'est cohérent (endroits d'un côté, parties
   de l'autre), mais un spectateur peut s'y perdre. Il faudrait régénérer la diapositive dans `cartes.py` (par exemple
   des icônes à la place des numéros) et refaire le rendu.
2. **Mineurs non corrigés** :
   - tableaux et fenêtres de filtre en plein cadre, sans zoom (lisibles en 1080p) ;
   - « SumIf fait de même pour une somme » est dit sans être affiché (information utile, gardée) ;
   - le navigateur de fonctions est seulement survolé (son ouverture montre les fonctions de dates) ;
   - la puce « Des parenthèses dès que ET et OU se mélangent » a pour exemple une expression avec un seul OR ;
   - pendant le trajet recomposé de 4:32-4:35, quelques points pâles suivent le curseur.
3. **Durée** +36,0 s, à reporter à l'intégration (`fiche.json` : `duree_s` 427,13).

## ElevenLabs
2 générations : 93 caractères (introduction) et 13 caractères (« On visualise. », 2ᵉ livraison). Le compteur du compte partagé indiquait 104 585 au moment de l'appel, sur 131 000.
D'autres sessions consomment en même temps.
