#!/usr/bin/env bash
# Planches 1 image / PAS s (défaut 3), 4x4, horodatées (temps de la vidéo publiée).
# Usage : planches.sh NN [PAS] [DEBUT] [FIN]   ->  $QA/pl/NN[_DEBUT]/planche_XX.jpg
QA=${QA:-/tmp/qa}; cd /home/user/Metabase-Formation
n=$1; PAS=${2:-3}; T0=${3:-0}; T1=${4:-100000}
f=$(ls videos_fr_entreprise/1-debutant/$n\ -*.mp4)
O=$QA/pl/$n${3:+_$3}; rm -rf $O; mkdir -p $O/img
ffmpeg -v error -y -ss $T0 -to $T1 -i "$f" -vf "fps=1/$PAS,scale=480:-1,drawtext=text='%{eif\:t+$T0\:d}.%{eif\:mod(t*10+$T0*10\,10)\:d}s':x=6:y=6:fontsize=22:fontcolor=yellow:box=1:boxcolor=black" -vsync vfr $O/img/%04d.jpg
ffmpeg -v error -y -framerate 1 -i $O/img/%04d.jpg -vf "tile=4x4:padding=4:color=white" $O/planche_%02d.jpg
ls $O/planche_* | wc -l
