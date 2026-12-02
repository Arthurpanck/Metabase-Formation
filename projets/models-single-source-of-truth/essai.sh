#!/usr/bin/env bash
# essai --debug d'une ou plusieurs scènes : essai.sh <dossier_dbg> <scenes> [etat]
set -e
P=projets/models-single-source-of-truth
cd "$(dirname "$0")/../.."
python3 $P/preparer_donnees.py --reset --etat "${3:-1}" >/dev/null
(cd outils/metabase && python3 nouvel_utilisateur.py ../../$P >/dev/null)
node outils/enregistrement/moteur.js $P --debug ${EXPLORE:+--explore} --scene "$2" --dbg travail/r6/dbg/$1 2>&1 | grep -v -e agent-proxy -e '^- ' -e 'Use the Read'
