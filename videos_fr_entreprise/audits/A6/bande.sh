#!/bin/bash
# bande.sh video debut fin fps sortie [cols] : vignettes horodatées (480 px)
V="$1"; D="$2"; F="$3"; R="${4:-10}"; O="$5"; C="${6:-5}"
T=$(mktemp -d)
ffmpeg -v error -y -ss $D -to $F -i "$V" -vf "fps=$R,scale=480:-1,drawtext=text='%{eif\:(t+$D)*100\:d}':x=4:y=4:fontsize=20:fontcolor=yellow:box=1:boxcolor=black" -vsync vfr "$T/%04d.jpg"
n=$(ls $T | wc -l); rows=$(( (n + C - 1) / C ))
ffmpeg -v error -y -framerate 1 -i "$T/%04d.jpg" -vf "tile=${C}x${rows}:padding=2" -frames:v 1 "$O"
rm -rf $T
