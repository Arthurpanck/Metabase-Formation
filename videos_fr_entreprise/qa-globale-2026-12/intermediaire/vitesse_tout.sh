#!/usr/bin/env bash
# Règle 7 : vitesse_curseur.py (10 i/s) sur les 20 vidéos ; résumé des marques RAPIDE / TRAVERSÉE par vidéo.
O=${QA:-/tmp/claude-0/qa}/vit; mkdir -p $O
cd "$(dirname "$0")/../../2-intermediaire"; for f in *.mp4; do n=${f:0:2}; [ $# -gt 0 ] && [[ ! " $* " =~ " $n " ]] && continue
python3 ../../outils/analyse/vitesse_curseur.py "$f" --fps 10 --json $O/$n.json > $O/$n.txt 2>&1
echo "$n trajets=$(grep -c '' $O/$n.txt) rapides=$(grep -c RAPIDE $O/$n.txt) traversees=$(grep -c TRAVERS $O/$n.txt)"; done; echo terminé
