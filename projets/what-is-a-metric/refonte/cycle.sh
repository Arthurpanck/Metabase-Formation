#!/bin/bash
# un tour de calage : texte/pauses -> voix -> mots -> passage --debug (retards.debug.json)
set -e
cd "$(dirname "$0")/../../.."
P=projets/what-is-a-metric/refonte; W=travail/metriques
python3 $P/ecrire_storyboard.py | tail -1
python3 $P/voix_temps.py plan $W/clips | tail -1
D=$(python3 -c "import json;print(json.load(open('$P/config.json'))['montage']['duree']+1)")
python3 outils/doublage/assembler_voix.py $P/script_fr.json $W/clips $W/voix_fr.wav --duree $D > $W/assemblage.log 2>&1
python3 $P/voix_temps.py mots $W/voix_fr.wav | tail -1
python3 $P/preparer_donnees.py --reset > /dev/null
(cd outils/metabase && python3 nouvel_utilisateur.py ../../$P > /dev/null 2>&1)
timeout 900 node outils/enregistrement/moteur.js $P --debug --dbg $W/dbg_cycle 2>&1 | grep "TERMINÉ\|ÉCHEC\|COMPRIMÉ\|absent" || true
