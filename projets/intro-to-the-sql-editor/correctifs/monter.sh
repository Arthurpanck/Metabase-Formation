#!/usr/bin/env bash
# Refaire la vidéo corrigée de l'Avancé 02 depuis la racine du dépôt (clips ElevenLabs déjà générés dans travail/sqlD/clips02).
set -euo pipefail
D=projets/intro-to-the-sql-editor/correctifs
python3 $D/rogner_clips.py travail/sqlD/clips02
python3 $D/cartes.py $D/capture_autorisations_0.65.9.4.png travail/d02/carte_64.0.png   # image réelle de la carte « À suivre » à 64,0 s :
#   ffmpeg -ss 64.0 -i "videos_fr_entreprise/3-avance/02 - Éditeur SQL de Metabase - écrire et visualiser sa première requête.mp4" -frames:v 1 travail/d02/carte_64.0.png
python3 outils/montage/remonter.py $D/montage.json                       # -> travail/sqlD/02_sans_fin.mp4
python3 outils/montage/ajouter_fin.py travail/sqlD/02_sans_fin.mp4 travail/sqlD/02_final.mp4   # fin animée commune
# sonie −16 LUFS, crête ≤ −1 dBFS (les répliques nouvelles ont plus de crête que la voix d'origine)
ffmpeg -v error -y -i travail/sqlD/02_final.mp4 -c:v copy -af "volume=0.8dB,alimiter=limit=0.84:attack=3:release=60:level=disabled" \
  -c:a aac -b:a 192k -movflags +faststart $D/video.mp4
