#!/bin/bash
# essai --debug : reset + compte neuf + moteur ; $1 = dossier de captures, $2.. = options
cd /home/user/Metabase-Formation
P=projets/field-filters-smart-filters-for-sql-questions
D=travail/field-filters-smart-filters-for-sql-questions/$1; shift
python3 $P/preparer_donnees.py --reset >/dev/null && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P >/dev/null) && \
timeout 900 node outils/enregistrement/moteur.js $P --debug --dbg $D "$@" 2>&1 | grep -v "^\s*$" | tail -40
