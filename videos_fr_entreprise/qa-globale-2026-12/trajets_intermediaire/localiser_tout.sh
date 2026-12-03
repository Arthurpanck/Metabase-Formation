# localise les trajets A4 dans les vidéos Intermédiaire actuelles, puis planche de vignettes (3 vidéos à la fois)
QA=${QA:-/tmp/qa}; mkdir -p $QA/ti; cd /home/user/Metabase-Formation/videos_fr_entreprise/qa-globale-2026-12/trajets_intermediaire
for n in "$@"; do
  ( [ -s $QA/ti/$n.json ] || python3 trajets_int.py localiser $n $QA/ti/$n.json > $QA/ti/$n.loc.txt 2>&1
    python3 trajets_int.py vignettes $n $QA/ti/$n.json $QA/ti/v$n; echo "$n fait" ) &
  while [ $(jobs -r | wc -l) -ge 3 ]; do sleep 3; done
done; wait; echo terminé
