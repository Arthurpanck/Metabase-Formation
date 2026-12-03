#!/usr/bin/env bash
# Whisper small (fr), mots horodatés, des 20 vidéos Intermédiaire. JSON dans $QA/tr, texte dans transcriptions/.
QA=${QA:-/tmp/claude-0/qa}; D=$(cd "$(dirname "$0")" && pwd)
cd /home/user/Metabase-Formation
mkdir -p $QA/tr $D/transcriptions
for f in videos_fr_entreprise/2-intermediaire/*.mp4; do n=$(basename "$f" | cut -c1-2)
  [ $# -gt 0 ] && [[ ! " $* " =~ " $n " ]] && continue
  python3 outils/analyse/transcrire.py "$f" $QA/tr/$n.json --modele small --langue fr > $D/transcriptions/$n.txt 2>$QA/tr/$n.err
  echo "$n fait"
done
echo terminé
