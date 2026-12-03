#!/usr/bin/env bash
# Bandes début / fin de chaque vidéo : 0,5 1,5 2,2 2,4 2,6 3 4 6 s puis d-5 … d-0,1 s (320 px, horodatées).
QA=${QA:-/tmp/qa}; cd /home/user/Metabase-Formation; O=$QA/bornes; mkdir -p $O
for f in videos_fr_entreprise/1-debutant/${1:-*}*.mp4; do
  n=$(basename "$f" | cut -c1-2); d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f"); rm -f $O/${n}_*.jpg
  i=0; for t in 0.5 1.5 2.2 2.4 2.6 3 4 6 $(python3 -c "d=$d;print(' '.join(f'{d-x:.2f}' for x in (5,4,3,2.5,2,1.5,1,0.1)))"); do
    i=$((i+1)); ffmpeg -v error -y -ss $t -i "$f" -frames:v 1 -vf "scale=320:-1,drawtext=text='$t':x=4:y=4:fontsize=18:fontcolor=yellow:box=1:boxcolor=black" $O/${n}_$(printf %02d $i).jpg
  done
  ffmpeg -v error -y -framerate 1 -i $O/${n}_%02d.jpg -vf "tile=8x2:padding=2:color=white" $O/bande_$n.jpg
done
