#!/usr/bin/env bash
# Planches-contacts horodatées d'une vidéo, pour « lire » le déroulé (un agent multimodal regarde les PNG).
# Usage : planches.sh video.mp4 dossier_sortie [pas_en_s=2] [grille=3x3]
set -euo pipefail
V="$1"; O="$2"; PAS="${3:-2}"; G="${4:-3x3}"
mkdir -p "$O/img"
ffmpeg -v error -y -i "$V" -vf "fps=1/$PAS,scale=640:-1,drawtext=text='%{pts\:hms}':x=10:y=10:fontsize=28:fontcolor=yellow:box=1:boxcolor=black" -vsync vfr "$O/img/%03d.jpg"
ffmpeg -v error -y -framerate 1 -i "$O/img/%03d.jpg" -vf "tile=$G" "$O/planche_%02d.jpg"
# planches décalées (secondes impaires) pour doubler la précision
ffmpeg -v error -y -ss $((PAS/2)) -i "$V" -vf "fps=1/$PAS,scale=640:-1,drawtext=text='%{eif\:t+$((PAS/2))\:d}s':x=10:y=10:fontsize=30:fontcolor=red:box=1:boxcolor=white" "$O/img/b%03d.jpg"
ffmpeg -v error -y -framerate 1 -i "$O/img/b%03d.jpg" -vf "tile=3x4" "$O/planche_decalee_%02d.jpg"
ls "$O"/planche*
