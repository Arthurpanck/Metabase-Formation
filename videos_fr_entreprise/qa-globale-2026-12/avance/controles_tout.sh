# QA Avancé : controle_final.py sur les 17 vidéos (version livrée gardée dans $QA/orig), 3 à la fois
QA=${QA:-/tmp/qa}; H=/home/user/Metabase-Formation/videos_fr_entreprise/qa-globale-2026-12/avance
cd /home/user/Metabase-Formation/videos_fr_entreprise/3-avance; mkdir -p $QA/ctl
while read n tf extra; do
  ( python3 $H/controle_final.py $QA/orig/$n.mp4 "$(ls $n\ -*.mp4)" $tf $extra > $QA/ctl/$n.txt 2>&1 ) &
  while [ $(jobs -r | wc -l) -ge 3 ]; do sleep 2; done
done <<'L'
01 440.9
02 64.5
03 443.7
04 66.4
05 421.6
06 60.9
07 393.2
08 49.9
09 195.0
10 91.0
11 163.6
12 83.8
13 322.2
14 152.7
15 148.9
16 102.0
17 426.5 --coupes 31.40-32.50,36.30-37.90,331.10-332.30,334.30-335.70
L
wait; echo terminé
