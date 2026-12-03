#!/usr/bin/env bash
# Règle 7 : suivi du curseur (vitesse_curseur.py, 10 i/s) des 4 nouvelles vidéos publiées.
QA=${QA:-/tmp/qa}; cd /home/user/Metabase-Formation; mkdir -p $QA/curseur
for n in 21 22 24 10; do f=$(ls videos_fr_entreprise/1-debutant/$n\ -*.mp4)
  python3 outils/analyse/vitesse_curseur.py "$f" --fps 10 --json $QA/curseur/$n.json > $QA/curseur/$n.txt 2>&1; echo "$n fait"; done; echo terminé
