#!/usr/bin/env bash
# Planches à 1 image / 3 s (5×4 = 60 s par planche, horodatage incrusté) des 20 vidéos Intermédiaire.
# Usage : planches.sh [dossier_sortie=/tmp/claude-0/qa/pl] [NN ...]
O=${1:-/tmp/claude-0/qa/pl}; shift || true
cd "$(dirname "$0")/../../2-intermediaire"
for f in *.mp4; do n=${f:0:2}
  [ $# -gt 0 ] && [[ ! " $* " =~ " $n " ]] && continue
  mkdir -p $O/$n; rm -f $O/$n/*.jpg
  ffmpeg -v error -y -i "$f" -vf "fps=1/3,scale=480:-1,drawtext=text='%{pts\:hms}':x=6:y=6:fontsize=22:fontcolor=yellow:box=1:boxcolor=black" -vsync vfr $O/$n/i%03d.jpg
  ffmpeg -v error -y -framerate 1 -i $O/$n/i%03d.jpg -vf "tile=5x4:padding=4:color=gray" $O/$n/planche_%02d.jpg
  rm -f $O/$n/i*.jpg; echo "$n $(ls $O/$n | wc -l) planches"
done
echo terminé
