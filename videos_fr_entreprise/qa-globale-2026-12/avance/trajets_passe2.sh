# QA Avancé, 2e passe : trajets laissés par la 1re (curseur pas exactement en a, ou arrivée dans un zoom) : a recalé sur le
# curseur détecté, arrivée forcée. Entrée = sortie de la 1re passe ; sortie NNc.mp4. 13 #2-3 : déjà propres (petite flèche seule).
QA=${QA:-/tmp/qa}; T=$QA/tj; H=/home/user/Metabase-Formation/videos_fr_entreprise/qa-globale-2026-12/avance
while read n src l; do
  [ -s $T/${n}c.mp4 ] || python3 $H/trajets_refaire.py $n $T/$src $T/${n}c.mp4 --seulement $l --forcer $l --recaler > $T/${n}c.log 2>&1 < /dev/null
  echo "$n fait"
done <<'L'
05 05b.mp4 2
03 03.mp4 13
07 07.mp4 15,21,26
10 10.mp4 0
15 15.mp4 0,1
17 17.mp4 5,8,16
L
echo terminé
# 3e passe essayée sur 07 #15 (infobulle « Metabot (Ctrl+K) » emportée) et 17 #16 (« autom » emporté) avec --seuil-a 0.6 :
# le gabarit ne retrouve pas le curseur (main de 0,6 sur un survol), le trajet sortait SANS curseur : rejetée, laissés.
