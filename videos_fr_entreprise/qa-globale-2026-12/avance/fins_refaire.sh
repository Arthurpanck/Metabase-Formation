# QA Avancé : fins refaites (refaire_fin.py) ; TI = dernière image de contenu, PAROLE = fin de parole (enveloppe)
#  07, 09, 10, 17 : la voix continuait sur la carte « Merci d'avoir regardé ! » (09 : en plus, coupe sèche vers un fond vide 0,4 s)
#  01, 11, 14, 15, 16 : le fondu vers la carte partait 0,0-0,3 s après la dernière parole (réglage commun : 0,55 s)
QA=${QA:-/tmp/qa}; mkdir -p $QA/refaits; cd /home/user/Metabase-Formation/videos_fr_entreprise/3-avance
H=/home/user/Metabase-Formation/videos_fr_entreprise/qa-globale-2026-12/avance
while read n ti tp; do
  [ -s $QA/refaits/$n.mp4 ] || python3 $H/refaire_fin.py "$(ls $n\ -*.mp4)" $QA/refaits/$n.mp4 $ti $tp < /dev/null
done <<'L'
10 91.37 91.91
07 393.53 395.14
09 195.37 197.43
11 164.00 163.73
14 152.97 152.79
15 149.07 149.00
16 102.13 102.13
01 441.23 441.19
17 426.97 432.12
L
echo terminé
