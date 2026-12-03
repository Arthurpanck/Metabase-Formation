# QA Avancé : planches à 1 image / 3 s (8 × 6 vignettes de 240 px = 2 min 24 par planche), instant écrit sur chaque vignette
QA=${QA:-/tmp/qa}; mkdir -p $QA/pl; cd /home/user/Metabase-Formation/videos_fr_entreprise/3-avance
for f in *.mp4; do n=${f:0:2}
  ffmpeg -v error -y -i "$f" -vf "fps=1/3,scale=240:135,drawtext=text='%{pts\:hms}':x=2:y=2:fontsize=13:fontcolor=yellow:box=1:boxcolor=black,tile=8x6" -vsync vfr $QA/pl/${n}_%02d.png
done; echo terminé
