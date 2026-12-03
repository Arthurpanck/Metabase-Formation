#!/usr/bin/env bash
# Détecteur de logo (logos.py) à 2 images/s sur les 25 vidéos ; nouvelles vidéos d'abord.
QA=${QA:-/tmp/qa}; cd /home/user/Metabase-Formation; mkdir -p $QA/logos
for n in 10 21 22 24 01 02 03 04 05 06 07 08 09 11 12 13 14 15 16 17 18 19 20 23 25; do
  f=$(ls videos_fr_entreprise/1-debutant/$n\ -*.mp4); [ -s $QA/logos/$n.txt ] && continue
  python3 videos_fr_entreprise/qa-globale-2026-12/debutant/logos.py "$f" 2 > $QA/logos/$n.txt 2>&1; echo "$n fait"
done; echo terminé
