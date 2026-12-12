#!/bin/bash
# synchro seule (après boucle.sh) : cycle --debug puis synchroniser.py, jusqu'à écart max ≤ 1,3 s (5 tours au plus).
# Si le tour passe, on garde l'état MESURÉ (les retouches que synchroniser.py vient d'écrire sont annulées).
cd "$(dirname "$0")"
for i in 1 2 3 4 5; do
  ./cycle.sh 2>&1 | grep "ÉCHEC"
  cp coupures.json /tmp/coupures.bak; cp pauses_en_plus.json /tmp/pauses.bak
  python3 synchroniser.py retards.debug.json > sync_final.txt; m=$(tail -1 sync_final.txt); echo "synchro $i : $m"
  if python3 -c "import sys; sys.exit(0 if float('$m'.split()[2])<=1.3 else 1)"; then
    cp /tmp/coupures.bak coupures.json; cp /tmp/pauses.bak pauses_en_plus.json; echo "état mesuré gardé"; break; fi
done
