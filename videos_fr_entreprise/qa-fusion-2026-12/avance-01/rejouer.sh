#!/usr/bin/env bash
# QA fusion Avancé 01 — chaîne de correction rejouable (depuis la racine du dépôt).
# Entrée : la vidéo livrée par la fusion (cf60133), copiée en travail/qa01/avant.mp4.
set -euo pipefail
S=videos_fr_entreprise/qa-fusion-2026-12/avance-01; W=travail/qa01; mkdir -p $W
V="videos_fr_entreprise/3-avance/01 - Metabase et votre base - SQL, cache, modèles et transformations.mp4"
[ -s $W/avant.mp4 ] || cp "$V" $W/avant.mp4
# 1. correspondance d'images avec la source de la refonte (21db394, vidéo d'avant les audits, sans miniature) :
#    git cat-file blob 21db394566663aa47de2e052912027f873a911b5 > $W/old_refonte.mp4
python3 $S/vignettes.py $W/avant.mp4 $W/vig_avant.npy
python3 $S/vignettes.py $W/old_refonte.mp4 $W/vig_old_refonte.npy
python3 $S/aligner.py $W/vig_avant.npy $W/vig_old_refonte.npy $W/map_ref2.json --decalage -1.32 --tol 0.15 --jusqua 9458
# 2. specs A5 recalées (A5 = source + 2,5 s de miniature), puis spec_passe1.json (A5 + Studio de données) écrite à la main
python3 $S/recaler_specs.py videos_fr_entreprise/audits/3-avance/specs/01.json $W/map_ref2.json $W/a5_recale.json
python3 outils/montage/figer_ralentir.py $S/spec_passe1.json            # -> $W/v1.mp4 (426,90 s)
# 3. images : aller-retour parasite du curseur après le 1er trajet (images 1755-1762, comme A5 passe 2) et flash
#    « Chargement… » d'une image (11500) remplacés par l'image précédente
ffmpeg -v error -y -i $W/v1.mp4 -filter_complex "[0:v]split[a][b];[a][b]freezeframes=first=1755:last=1762:replace=1754[c];[c]split[d][e];[d][e]freezeframes=first=11500:last=11500:replace=11499[v]" \
  -map "[v]" -map 0:a -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a copy -movflags +faststart $W/v2.mp4
# 4. dernière image du clip de fin perdue par l'encodage (12 806 images pour 12 807) : rajoutée
ffmpeg -v error -y -i $W/v2.mp4 -vf "tpad=stop_mode=clone:stop=1" -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a copy -movflags +faststart $W/v3.mp4
