# QA Avancé : transcription Whisper small (fr), mots horodatés, des 17 vidéos de 3-avance/
QA=${QA:-/tmp/qa}; mkdir -p $QA/tr
cd /home/user/Metabase-Formation
for f in videos_fr_entreprise/3-avance/*.mp4; do
  n=$(basename "$f" | cut -c1-2)
  [ -s $QA/tr/$n.json ] && continue
  python3 outils/analyse/transcrire.py "$f" $QA/tr/$n.json --modele small --langue fr > $QA/tr/$n.txt 2>$QA/tr/$n.err
  echo "$n fait"
done
echo terminé
