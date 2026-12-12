#!/bin/bash
# calage complet : débordements (pauses), puis synchro mot -> geste, puis temps morts
cd "$(dirname "$0")"
for i in 1 2 3 4; do ./cycle.sh 2>&1 | grep "ÉCHEC"; r=$(python3 ajuster_temps.py | tail -1); echo "débordements $i : $r"; [ "$r" = "stable" ] && break; done
for i in 1 2 3 4 5; do ./cycle.sh 2>&1 | grep "ÉCHEC"; m=$(python3 synchroniser.py retards.debug.json | tail -1); echo "synchro $i : $m"; python3 -c "import sys; sys.exit(0 if float('$m'.split()[2])<=1.2 else 1)" && break; done
./cycle.sh 2>&1 | grep "ÉCHEC"; python3 ajuster_temps.py | tail -3
./cycle.sh 2>&1 | grep "ÉCHEC\|durée"; python3 synchroniser.py retards.debug.json > sync_final.txt; tail -1 sync_final.txt
