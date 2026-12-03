# QA Avancé : détecteur de logo (2 i/s) et tics sur les 17 vidéos, puis suivi du curseur (10 i/s, 2 vidéos à la fois)
QA=${QA:-/tmp/qa}; mkdir -p $QA/lg $QA/vc; cd /home/user/Metabase-Formation/videos_fr_entreprise/3-avance
H=/home/user/Metabase-Formation/videos_fr_entreprise/qa-globale-2026-12/avance
: > $QA/clics.txt
for f in *.mp4; do n=${f:0:2}
  [ -s $QA/lg/$n.txt ] || nice python3 $H/logos.py "$f" 2 > $QA/lg/$n.txt 2>&1
  python3 $H/clics.py "$f" >> $QA/clics.txt
done; echo logos terminé
ls *.mp4 | xargs -P 2 -I{} sh -c 'n=$(echo "{}" | cut -c1-2); [ -s '$QA'/vc/$n.json ] || nice python3 /home/user/Metabase-Formation/outils/analyse/vitesse_curseur.py "{}" --fps 10 --json '$QA'/vc/$n.json > '$QA'/vc/$n.txt 2>&1; echo "$n vc"'
echo terminé
