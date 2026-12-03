#!/usr/bin/env bash
# Règle 7 : vitesse_curseur.py (10 i/s) sur les vidéos demandées (toutes par défaut), 3 en parallèle ;
# résumé des marques RAPIDE / TRAVERSÉE par vidéo. Usage : vitesse_tout.sh [NN ...]
O=${QA:-/tmp/claude-0/qa}/vit; mkdir -p $O
cd "$(dirname "$0")/../../2-intermediaire"
L=$( [ $# -gt 0 ] && echo "$@" || ls *.mp4 | cut -c1-2 )
printf '%s\n' $L | xargs -P 3 -I{} sh -c 'f=$(ls {}\ -*.mp4); python3 ../../outils/analyse/vitesse_curseur.py "$f" --fps 10 --json '$O'/{}.json > '$O'/{}.txt 2>&1; echo "{} trajets=$(grep -c "" '$O'/{}.txt) rapides=$(grep -c RAPIDE '$O'/{}.txt) traversees=$(grep -c TRAVERS '$O'/{}.txt)"'
echo terminé
