#!/usr/bin/env bash
# QA fusion Avancé 01 — chaîne de correction rejouable (depuis la racine du dépôt). Version livrée = passe 2.
# Entrée : la vidéo livrée par la fusion (cf60133), copiée en travail/qa01/avant.mp4.
set -euo pipefail
S=videos_fr_entreprise/qa-fusion-2026-12/avance-01; W=travail/qa01; mkdir -p $W
V="videos_fr_entreprise/3-avance/01 - Metabase et votre base - SQL, cache, modèles et transformations.mp4"
[ -s $W/avant.mp4 ] || git show cf60133:"$V" > $W/avant.mp4
# 1. analyse : correspondance d'images avec la source de la refonte (vidéo d'avant les audits, sans miniature)
[ -s $W/old_refonte.mp4 ] || git cat-file blob 21db394566663aa47de2e052912027f873a911b5 > $W/old_refonte.mp4
python3 $S/vignettes.py $W/avant.mp4 $W/vig_avant.npy
python3 $S/vignettes.py $W/old_refonte.mp4 $W/vig_old_refonte.npy
python3 $S/aligner.py $W/vig_avant.npy $W/vig_old_refonte.npy $W/map_ref2.json --decalage -1.32 --tol 0.15 --jusqua 9458
python3 $S/continuite.py $W/vig_avant.npy $W/vig_old_refonte.npy $W/map_ref2.json 76 9325 --decalage -1.32
#    specs A5 recalées (A5 = source + 2,5 s de miniature) -> a5_recale.json, base de spec_passe1.json puis spec_passe2.json
python3 $S/recaler_specs.py videos_fr_entreprise/audits/3-avance/specs/01.json $W/map_ref2.json $W/a5_recale.json
# 2. pré-traitement (YUV brut) : dézoom recalculé à la place de l'insert du schéma (1:44,9), images 4966 et 10903
#    remplacées, phrase redondante coupée (210,80-214,10 s)
python3 $S/pretraiter.py $W/avant.mp4 $W/avant_pre.mkv
# 3. lisibilité (règle 7) : 16 ralentis, 19 gels, 11 trajets avec sprite du curseur, voix recalée
python3 outils/montage/figer_ralentir.py $S/spec_passe2.json                     # -> $W/v4.mp4 (12 808 images)
# 4. image parasite restante à l'arrivée du 1er trajet (1762, curseur revenu à 763 px) et dernière image du clip de fin
ffmpeg -v error -y -i $W/v4.mp4 -filter_complex "[0:v]split[a][b];[a][b]freezeframes=first=1762:last=1762:replace=1761,tpad=stop_mode=clone:stop=1[v]" \
  -map "[v]" -map 0:a -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a copy -movflags +faststart $W/v5.mp4
cp $W/v5.mp4 "$V"
