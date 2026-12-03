#!/usr/bin/env bash
# Transcription Whisper small (fr) des 25 vidéos Débutant publiées ; nouvelles vidéos (10, 21, 22, 24) d'abord.
# QA = dossier de travail hors dépôt (json bruts) ; les .txt sont copiés dans transcriptions/.
QA=${QA:-/tmp/qa}; cd /home/user/Metabase-Formation
D=videos_fr_entreprise/1-debutant; T=videos_fr_entreprise/qa-globale-2026-12/debutant/transcriptions
mkdir -p $QA/tr $T
for n in 10 21 22 24 01 02 03 04 05 06 07 08 09 11 12 13 14 15 16 17 18 19 20 23 25; do
  f=$(ls $D/$n\ -*.mp4); [ -s $QA/tr/$n.json ] && continue
  python3 outils/analyse/transcrire.py "$f" $QA/tr/$n.json --modele small --langue fr > $T/$n.txt 2>$QA/tr/$n.err
  echo "$n fait"
done
echo terminé
