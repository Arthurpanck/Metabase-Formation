#!/usr/bin/env bash
# Finition de la vidéo remontée (travail/c1/video.mp4, sortie de monter.py) :
#   1. sonie : gain vers −16 LUFS puis limiteur −1,5 dBFS (crête vraie ≤ −1 dBTP), image copiée telle quelle ;
#   2. habillage commun : miniature d'ouverture (pastille Avancé, nouveau titre) + carte de fin (--mode contenu) ;
#   3. fin animée commune (logo en points) à la place de la carte (ajouter_fin.py --depuis-carte).
# Usage : bash finir.sh GAIN_DB VIGNETTE_S      (depuis la racine du dépôt)
set -euo pipefail
G=${1:?gain en dB}; V=${2:?instant de la vignette (vidéo non habillée)}
P=projets/field-filters-smart-filters-for-sql-questions/fusion
T=travail/c1
NOM="05 - Filtres de champ et regroupement temporel en SQL dans Metabase"
ffmpeg -v error -y -i $T/video.mp4 -c:v copy -af "volume=${G}dB,alimiter=limit=0.8414:level=disabled:attack=5:release=50" \
  -c:a aac -b:a 192k $T/video_niveau.mp4
cp $T/video_niveau.mp4 "$P/$NOM (sans habillage).mp4"
python3 outils/montage/habiller.py $T/video_niveau.mp4 --titre "Filtres de champ et
regroupement temporel" --playlist Avancé --mode contenu --vignette "$V" \
  --sortie $T/video_habillee_carte.mp4 --png "$P/miniature.png" --planche $T/planche_habillage.png
python3 outils/montage/ajouter_fin.py $T/video_habillee_carte.mp4 "$P/$NOM.mp4" --depuis-carte
ffprobe -v error -show_entries format=duration -of csv=p=0 "$P/$NOM.mp4"
