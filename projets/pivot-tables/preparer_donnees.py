#!/usr/bin/env python3
"""Données propres à CETTE vidéo (024 « Pivot tables ») : l'original part de l'accueil et construit tout
dans l'éditeur ; aucun objet n'existe au départ. Ce script note les questions présentes (contenu d'exemple)
et, en --reset, supprime celles qu'une prise aurait pu créer.
  python3 preparer_donnees.py            # une fois -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise
"""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
ids_path = os.path.join(HERE, 'ids.json')
# nombres au format français (1 093,71) : réglage global de Metabase (QA : « 1,093.71 » à l'anglaise)
api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "}}})
if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card'):
        if c['id'] not in ids['cartes']:
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()
json.dump({"cartes": [c['id'] for c in api('GET', '/card')]}, open(ids_path, 'w'))
print('ok', open(ids_path).read()[:200])
