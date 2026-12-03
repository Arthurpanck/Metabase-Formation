# QA Avancé : trajets recomposés refaits avec "sprite": "curseur" (trajets_refaire.py), sur la vidéo finale
# (ou sur la vidéo dont la fin a déjà été refaite : $QA/refaits/NN.mp4). Sortie : $QA/tj/NN.mp4
QA=${QA:-/tmp/qa}; mkdir -p $QA/tj; cd /home/user/Metabase-Formation/videos_fr_entreprise/3-avance
H=/home/user/Metabase-Formation/videos_fr_entreprise/qa-globale-2026-12/avance
for n in "$@"; do
  src=$QA/refaits/$n.mp4; [ -s $src ] || src="$(ls $n\ -*.mp4)"
  [ -s $QA/tj/$n.mp4 ] || python3 $H/trajets_refaire.py $n "$src" $QA/tj/$n.mp4 > $QA/tj/$n.log 2>&1
  echo "$n fait ($src)"
done; echo terminé
