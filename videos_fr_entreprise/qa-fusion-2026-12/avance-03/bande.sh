#!/usr/bin/env bash
# Bande d'images horodatées à N i/s : bande.sh video debut duree fps sortie.png [colonnes]
set -e
v=$1; d=$2; n=$3; f=$4; out=$5; c=${6:-8}
tmp=$(mktemp -d)
ffmpeg -v error -ss "$d" -t "$n" -i "$v" -vf "fps=$f,scale=320:180,drawtext=text='%{pts\:flt}':x=5:y=5:fontsize=20:fontcolor=red:box=1:boxcolor=white" "$tmp/%04d.png"
k=$(ls "$tmp" | wc -l); r=$(( (k + c - 1) / c ))
ffmpeg -v error -pattern_type glob -i "$tmp/*.png" -vf "tile=${c}x${r}" -frames:v 1 -y "$out"
rm -rf "$tmp"
