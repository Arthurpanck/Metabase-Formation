#!/bin/bash
# planches à 2 i/s : 6x5 vignettes 320 px = 15 s par planche
V="$1"; O="$2"; D="${3:-0}"; F="${4:-99999}"
mkdir -p "$O/img"; rm -f "$O"/img/*.jpg "$O"/p_*.jpg
ffmpeg -v error -y -ss $D -to $F -i "$V" -vf "fps=2,scale=320:-1,drawtext=text='%{eif\:t+$D\:d}.%{eif\:mod(t*10+$D*10\,10)\:d}':x=4:y=4:fontsize=22:fontcolor=yellow:box=1:boxcolor=black" -vsync vfr "$O/img/%04d.jpg"
ffmpeg -v error -y -framerate 1 -i "$O/img/%04d.jpg" -vf "tile=6x5:padding=2" "$O/p_%02d.jpg"
ls "$O"/p_*.jpg | wc -l
