# audit-c — logo Metabase et audit de lisibilité des vidéos 17, 20, 23, 24, 25

Branche : `claude/debutant-audit-c`. Sans nouvelle prise Metabase : toutes les corrections sont faites sur les vidéos déjà
rendues (version actuelle, coupes S8 comprises), avec trois outils génériques ajoutés (voir « Pour RETEX »). Specs :
[`audit-c/specs/`](audit-c/specs/), nouvelles répliques : [`audit-c/clips/`](audit-c/clips/) (les specs lisent les entrées
dans `travail/audit-c/src/`, copies des vidéos avant cette session, non committées).
Format de sortie : 1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz mono.
Voix : Clémence (`i21CEl4V2LyRfaESBSjO`), `eleven_v4`, API REST, une génération par réplique, aucune relancée.

## Méthode de l'audit (commune aux cinq vidéos)

1. **Mesure** : `outils/analyse/vitesse_curseur.py` suit le faux curseur (flèche ou main de `cursor.js`) image par image
   à **10 i/s** (30 i/s sur les passages douteux) : gabarits à plusieurs échelles, recherche guidée par la différence
   d'images. Il découpe les trajets (durée, distance, vitesse moyenne et de pointe).
2. **Clics** : instants de `scenes.js` (instants de la vidéo rendue, sauf la 20 : −1,4 s après l'intro, coupe d'une
   retouche antérieure), arrivée réelle du curseur relevée sur la vidéo.
3. **Règles appliquées** (règle 7 de la consigne) : trajet de ≥ 200 px en moins de max(0,6 s ; distance / 900 px/s),
   ou vitesse de pointe > 1 600 px/s → **ralenti** ; arrêt < 0,4 s avant un clic, ou deux clics à moins de 0,8 s →
   **image figée** juste avant le clic (sauf après un trajet calme et isolé). Un trajet fait en une seule image (le
   curseur **saute**) → **trajet recomposé** (le vrai curseur, découpé sur l'image, glisse sur l'image nettoyée). Les
   transitions de zoom sont exclues (le curseur s'y déplace avec l'image, pas de lui-même).
   Propositions automatiques (`outils/analyse/proposer_ralentis.py`), puis vérifiées une à une sur des planches à 5-10 i/s.
4. **Voix** : jamais ralentie ni coupée. `outils/montage/ralentir.py` la découpe aux silences ; chaque morceau
   commence au nouvel instant de son premier mot (le temps ajouté devient un court silence ou est couvert par la phrase).
5. **Logo** : le faux logo en damier (`ooxoo / oxooo…`) est remplacé par le vrai motif
   (`..o.. / xooox / xxoxx / xoxox / xooox / ..o..`) avec `outils/montage/remplacer_logo.py` : mêmes points, même
   taille, même place, couleurs relevées sur l'image ; l'opacité du logo est mesurée à chaque image, donc les fondus
   (entrée, sortie, enchaîné) sont suivis exactement.

---

# 20 — Filtres sur les cartes et les titres
Fichier livré : `videos_fr_entreprise/1-debutant/20 - Filtres sur les cartes et les titres d'un tableau de bord Metabase.mp4`
(55,60 → **61,41 s**, 1920×1080)

## Passages relevés (instants de la vidéo d'avant → après)
| Passage | Mesure avant | Décision | Après |
|---|---|---|---|
| 11,8-13,4 « Catégorie » : Doohickey, Gadget, « Ajouter un filtre » | 3 clics en 1,1 s (écarts 0,5 et 0,6 s), arrêt 0,1 s ; trajet 485 px en 0,4 s (pointe 2 730 px/s) ; Gadget → bouton 330 px en 0,13 s | ralentis ×1,7 et ×3, image figée 0,3 s avant Gadget | écarts 0,8 et 1,1 s ; pointes ≤ 1 400 px/s |
| 26,9-28,0 vers l'en-tête « Aperçu des ventes pour… » | 429 px en 0,4 s puis 603 px en 0,5 s (pointe 2 135 px/s) | ralentis ×1,8 | ≥ 0,7 s par trajet |
| 29,9-35,3 filtre de titre : « Date », colonne de chaque carte, « Terminé », « Sauvegarder » | 7 clics en 4,9 s (écarts 0,45 à 1,1 s), traversées 547 px / 0,3 s, 1 018 px / 0,3 s (pointe 4 510 px/s), 739 px / 0,5 s ; le trajet vers « Sauvegarder » saute (213 px en une image) ; **4,3 s sans voix** : la liaison des cartes n'est pas dite | images figées (0,25-0,75 s) avant les clics, ralentis ×2 à ×3, trajet recomposé de 0,8 s vers « Sauvegarder », **deux répliques** | écarts 0,83 à 1,95 s ; « Terminé » : 919 px en 0,8 s ; « Sauvegarder » : 614 px en 0,8 s, sans saut |
| Laissés tels quels | 7,7 s et 9,0-9,9 s : déplacements dus au zoom (l'image entière glisse) ; « Trimestres », mode édition, entonnoirs : trajets de 0,6 à 1 s | — | — |

Nouvelles répliques (posées sur le temps ajouté, sans chevaucher la voix d'origine) :
- « Je connecte les deux cartes du haut, sur « Created At ». » (0:34.2)
- « Puis « Terminé », et « Sauvegarder ». » (0:37.6)

Logo : carte de titre (0-6,9 s, fondu de sortie 6,3-6,9 s) : faux motif dessiné en bleu sur fond bleu (seuls les points
pâles se voyaient) → vrai motif, points pleins **blancs** sur le fond bleu, points pâles inchangés.

## Contrôles
- Planches à 5-10 i/s des passages refaits, planche de toute la vidéo à 1 i/s ; logo vérifié à 0,2 s, 4 s et pendant le
  fondu (opacité mesurée 1 → 0 entre 6,3 et 6,9 s).
- Transcription Whisper de toute la sortie : toutes les phrases d'origine présentes et entières ; les deux nouvelles
  répliques reconnues (« Je connecte les deux cartes du haut sur Created at, puis Terminé et Sauvegarder. »).
- Volume : −16,7 LUFS (−16,4 avant). Fin : 0,9 s après le dernier mot, comme avant.
- Glossaire : `glossaire.py verifier` 0 bloquant, avec `--ecran` sur les libellés **lus sur l'image rendue** (« Colonne à
  filtrer », « Created At », « Orders.Created At », « Terminé », « Sauvegarder ») : pas de captures `--debug --explore`
  (aucune prise dans cette session). « Created At » est le nom de colonne affiché (le glossaire propose « Créé le »,
  l'écran fait foi).

## Écarts connus
- Pendant les images figées, l'image s'arrête ≈ 0,3 s (curseur posé sur sa cible) : voulu, c'est le temps d'arrêt
  avant le clic.
- Les ralentis répètent des images (pas d'interpolation, qui déformerait le texte de l'interface) : mouvement à 10-15
  images par seconde sur ces trajets, sans saccade visible sur les planches.
