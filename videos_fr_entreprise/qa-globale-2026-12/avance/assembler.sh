# QA Avancé : enchaîne les dernières étapes et remplace les vidéos de 3-avance/ (même nom). Originaux gardés dans $QA/orig.
# Chaîne par vidéo : fin refaite (refaits/) -> trajets refaits (tj/NN, NNb, NNc) -> [15 : titre] -> [17 : blancs retirés]
set -e
QA=${QA:-/tmp/qa}; H=/home/user/Metabase-Formation/videos_fr_entreprise/qa-globale-2026-12/avance
cd /home/user/Metabase-Formation/videos_fr_entreprise/3-avance; mkdir -p $QA/orig $QA/final
for n in 01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16 17; do
  f="$(ls $n\ -*.mp4)"; [ -s $QA/orig/$n.mp4 ] || cp "$f" $QA/orig/$n.mp4
  src=$QA/tj/$n.mp4
  [ -s $QA/tj/${n}b.mp4 ] && src=$QA/tj/${n}b.mp4          # 05, 13 : trajet supplémentaire refait (arrivée dans un zoom)
  [ -s $QA/tj/${n}c.mp4 ] && src=$QA/tj/${n}c.mp4          # 2e passe (trajets_passe2.sh)
  case $n in
    15) [ -s $QA/final/15.mp4 ] || python3 $H/titre_15.py $QA/t15f $src $QA/final/15.mp4 < /dev/null; src=$QA/final/15.mp4 ;;
    17) [ -s $QA/final/17.mp4 ] || python3 $H/couper_blancs.py $src $QA/final/17.mp4 31.40-32.50 36.30-37.90 331.10-332.30 334.30-335.70 < /dev/null; src=$QA/final/17.mp4 ;;
  esac
  cp "$src" "$f"; echo "$n <- $src"
done
echo terminé
