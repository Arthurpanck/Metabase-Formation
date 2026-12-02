# Audit A3b — 06 « Réutiliser ses agrégations dans Metabase : meilleur mois par année »

Fichier livré : `video.mp4`, **84,57 → 94,80 s** (1:35), 1920×1080, 30 i/s, H.264 yuv420p (crf 17), AAC 48 kHz mono,
**−16,1 LUFS** (−16,0 avant). Prise d'origine Metabase 0.65.6.2 (non refilmée). Branche `claude/audit-a3-l2-f2`.

**Verdict : corrigé.** Faux logo de la carte de titre remplacé par le vrai ; la démonstration, très rapide dans
l'original (traversées d'écran en 0,3-0,5 s, clics à 0,6 s d'écart), est rendue lisible (+10,2 s) ; la voix ne dit
ni version ni nouveauté.

## Méthode
- Planches à 2 images/s de toute la vidéo F2, regardées en entier ; Whisper `medium` (fr), mots horodatés.
- Curseur : `vitesse_curseur.py --fps 10` (629 images sur 846 avec curseur trouvé) ; `proposer_ralentis.py
  --recomposer` avec les clics de `scenes.js` (ici alignés sur la vidéo à 0,1 s près) et les transitions de zoom de
  `config.json` exclues ; chaque proposition revue sur des bandes à 10 et 30 images/s.
- Corrections : `figer_ralentir.py` (l'image mène ; la voix, découpée aux silences, est décalée dans les blancs,
  jamais ralentie), puis `remplacer_logo.py`. Specs : [`audit/1_lisibilite.json`](audit/1_lisibilite.json),
  [`audit/2_logo.json`](audit/2_logo.json). Chaque trajet recomposé a été vérifié image par image (bandes à 10 i/s).

## Passages relevés et décision (instants F2 → livrés)
| Passage F2 (s) | Geste | Avant | Décision | Après |
|---|---|---|---|---|
| 12,2-12,73 | pastille « Orders » → bouton « Aperçu » (toute la largeur) | 1 163 px en 0,5 s, pointe 4 900 px/s | ralenti ×2 du départ + trajet recomposé de 1,0 s (départ pris à 12,4 s, curseur hors de la pastille : le premier essai emportait un morceau bleu de la pastille avec le curseur) | 12,4-13,8 : glissé propre, infobulle « Aperçu » lue avant le clic |
| 13,55-14,12 | aperçu ouvert → en-têtes du tableau | 943 px en 0,6 s | trajet recomposé 1,05 s (sur l'image d'avant) | lisible |
| 14,27-15,83 | survol des en-têtes | 286 et 255 px en 0,3-0,4 s | ralentis ×1,67 et ×1,3 | ≥ 0,5 s par en-tête |
| 17,1-17,7 | fermeture de l'aperçu, puis « Résumer » **0,6 s après** | 1 146 px en 0,5 s, pointe 4 521 px/s | trajet recomposé 1,22 s | 19,1-20,3 ; deux clics à 1,8 s d'écart ; « Je clique sur Résumer » pendant le trajet |
| 22,35-23,18 | « Total » choisi → « Choisissez une colonne… », pendant un panoramique du zoom | 1 385 px en 0,7 s | ralenti ×1,4 (un trajet recomposé aurait figé la caméra puis l'aurait fait sauter) | 1,16 s |
| 23,57-23,73 ; 25,73 | arrivée sur la liste des colonnes ; « Created At » | 124 px en 0,1 s ; arrêt 0,1 s avant le clic | ralenti ×2,2 ; gels 0,3 s avant chaque clic | arrêts ≥ 0,4 s |
| 26,68-27,32 | vers « Aperçu », à travers un panoramique | 943 px en 0,7 s | ralenti ×1,3 | 0,83 s |
| 29,62-31,68 | tableau → croix de l'aperçu → « Résumer » | 1 270 et 1 128 px en 0,6-0,7 s, pointes > 3 000 px/s | 2 trajets recomposés (1,33 et 1,22 s) + gel 0,3 s | lisibles |
| 35,47-38,43 | « Maximum de… » → « Somme de Total » → « Choisissez une colonne » | 238, 934 et 216 px en 0,3-0,7 s | ralentis ×1,67, ×2 (au lieu du ×3 proposé : passage pris dans un panoramique) et ×1,67 ; gel 0,3 s à 40,93 | ≥ 0,6 s |
| 48,23-51,43 | « Supprimer » l'étape → « Colonne personnalisée » | 737 px en 0,4 s, pointe 3 801 px/s ; clics à 0,8 s | trajet recomposé 0,86 s, ralentis ×1,67 et ×1,35, gels 0,3 s | lisible |
| 67,8-67,9 | **saut** du curseur vers « Donnez un nom à votre colonne » | 1 044 px en 1 image | trajet recomposé 1,15 s (sur l'image d'avant) | 76,4-77,6 : glissé visible |
| 71,73-72,53 | « Terminé » → « Aperçu » | 650 px en 0,7 s | ralenti ×1,3 + gel 0,3 s | ≥ 0,9 s |

Laissés : 16,1-16,6 (460 px en 0,5 s, puis 0,5 s d'arrêt avant le clic), survols dans les menus zoomés (≤ 360 px
d'écran, soit ≤ 210 px réels), transitions et panoramiques du zoom (la caméra bouge, pas le curseur).

**Remesure de la vidéo livrée** (`vitesse_curseur.py --fps 10`) : plus aucun saut ni traversée de 1 000 px en moins
de 0,8 s ; les trajets marqués « RAPIDE » restants sont les trajets recomposés de 0,9-1,2 s pour 960-1 240 px
(≈ 1 100 px/s en moyenne, avec accélération et freinage) et les trois panoramiques (24,9-26,1, 30,4-31,3,
43,1-44,4 s).

## Logo
La carte de titre (0-10,6 s, fondu de sortie 10,0-10,6 s) portait le faux motif en damier (points pâles visibles :
`..o.. / x...x / ...x. / x...x / ..... / ..x..`). Corrigé par `remplacer_logo.py` (x0 = 104, y0 = 92, pas 20,
r 7) : vrai motif `..o.. / xooox / xxoxx / xoxox / xooox / ..o..`, points pleins **blancs** sur le fond bleu, pâles
inchangés, comme `maj_debutant/audit-c/specs/20_logo.json`. L'opacité suit le fondu (vérifié à 4 i/s de 8,5 à 11 s).
Avant / après : [`audit/logo_avant_apres.png`](audit/logo_avant_apres.png). Pas d'autre logo à points (pas de
carte de fin depuis F2).

## Contrôles
**Demande d'origine** (REFONTE §2, ligne 06) : « couper dès 1:28, carte de fin standard » — tenu par F2 (coupe 0,5 s
après la dernière réplique, la carte de fin standard viendra de l'habillage) ; l'audit ne touche pas à la fin.

**Transcription** (Whisper `small`, vidéo livrée) : les 31 morceaux de la version F2, dans l'ordre, aucun perdu ni
doublé ; chaque réplique reste sur son geste (« Je clique sur Résumer » pendant le trajet vers « Résumer », « …puis
Total » au clic sur « Total », « Je la nomme Évaluation » pendant la saisie du nom).

**Mentions** : aucune version, aucune nouveauté (la carte dit « Éditeur de requête »), aucun appel YouTube, aucune
URL, aucune offre Cloud, aucun écran d'administration.

**Silences** : le plus long fait 3,6 s (52,0-55,6 s : retour au premier niveau d'agrégation, suppression de l'étape,
ouverture de « Colonne personnalisée », gestes visibles). Aucun tic.

**Format** : 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz mono, −16,1 LUFS. Début sur la carte de titre, voix dès
0,0 s ; fin 0,52 s après la dernière réplique (« …dans des colonnes personnalisées. »), sans carte de fin.

## Écarts restants
- « Résumer » est entendu « Résumé » par Whisper (prononciation d'origine).
- Les trajets recomposés gardent l'image de départ jusqu'à l'arrivée : le survol d'un bouton traversé ne s'allume
  pas pendant le glissé (rien de visible ici : l'écran ne change pas entre départ et arrivée).

## ElevenLabs
Aucune génération (0 caractère).
