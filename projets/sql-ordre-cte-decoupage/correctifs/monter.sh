#!/usr/bin/env bash
# Refaire la vidéo corrigée de l'Avancé 04 (ex-03) depuis la racine du dépôt (clips ElevenLabs déjà générés dans travail/sqlD/clips04).
set -euo pipefail
D=projets/sql-ordre-cte-decoupage/correctifs
#   cartes/resultat_select_etoile.png : image source à 156,40 s, transparente au-dessus de y = 688 (panneau de résultats seul)
#   fond de la carte : ffmpeg -ss 394.75 -i "videos_fr_entreprise/3-avance/03 - Requêtes SQL dans Metabase - ordre des clauses, CTE, découpage.mp4" -frames:v 1 $D/cartes/fond_resume.png
python3 projets/intro-to-the-sql-editor/correctifs/rogner_clips.py travail/sqlD/clips04
python3 $D/cartes.py $D/capture_transformer_en_modele_0.65.9.4.png $D/capture_metadonnees_modele_0.65.9.4.png
python3 outils/montage/remonter.py $D/montage.json                       # -> travail/sqlD/04_final.mp4 (miniature et fin animée déjà dans la source)
ffmpeg -v error -y -i travail/sqlD/04_final.mp4 -c:v copy -af "volume=0.5dB,alimiter=limit=0.84:attack=3:release=60:level=disabled" \
  -c:a aac -b:a 192k -movflags +faststart $D/video.mp4
