#!/usr/bin/env bash
# Bande serrée horodatée (temps absolu) : bande.sh NN debut duree [ips=2] [sortie]
cd "$(dirname "$0")/../../2-intermediaire"; f=$(ls $1\ -*.mp4); I=${4:-2}; O=${5:-/tmp/claude-0/qa/bande_$1_$2.jpg}
N=$(python3 -c "import math;print(math.ceil($3*$I))"); C=5; R=$(( (N+C-1)/C ))
ffmpeg -v error -y -ss $2 -t $3 -i "$f" -vf "fps=$I,scale=384:-1,drawtext=text='%{pts\:hms\:$2}':x=4:y=4:fontsize=18:fontcolor=yellow:box=1:boxcolor=black,tile=${C}x${R}" -frames:v 1 "$O" && echo "$O"
