# QA : dossier de travail (planches, transcriptions, rendus intermédiaires), hors dépôt
QA=${QA:-/tmp/qa}
cd /home/user/Metabase-Formation
OUT=$QA/tr
for f in videos_fr_entreprise/1-debutant/*.mp4; do
  n=$(basename "$f" | cut -c1-2)
  [ -s $OUT/$n.json ] && continue
  python3 outils/analyse/transcrire.py "$f" $OUT/$n.json --modele small --langue fr > $OUT/$n.txt 2>$OUT/$n.err
  echo "$n fait"
done
echo terminé
