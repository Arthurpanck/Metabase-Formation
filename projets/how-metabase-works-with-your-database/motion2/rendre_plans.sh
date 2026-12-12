#!/bin/bash
# Rend chaque plan de plans.json en MP4 (anim/rendu.js), 3 en parallèle.
#   bash rendre_plans.sh <dossier_sortie> [A B ...]
set -e
cd "$(dirname "$0")"; OUT="$1"; shift; mkdir -p "$OUT"
IDS="$*"; [ -z "$IDS" ] && IDS=$(python3 -c "import json; print(' '.join(p['id'] for p in json.load(open('plans.json'))['plans']))")
for id in $IDS; do
  read d f < <(python3 -c "import json,sys; p=[p for p in json.load(open('plans.json'))['plans'] if p['id']==sys.argv[1]][0]; print(p['debut'], p['fin'])" $id)
  echo "$id $d $f"
done | xargs -P 3 -L 1 bash -c 'node anim/rendu.js plan $1 $2 "'"$OUT"'/$0.mp4"'
echo terminé
