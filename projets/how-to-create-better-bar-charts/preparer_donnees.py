#!/usr/bin/env python3
"""Données propres à CETTE vidéo (« How to create better bar charts ») : l'original part de tables brutes de la base d'exemple
(Products) et n'enregistre rien ; il n'y a donc aucun objet à recréer.
  python3 preparer_donnees.py            # note les questions / tableaux de bord existants -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime tout ce qui a été créé depuis
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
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
if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card'):
        if c['id'] not in ids['cards']: api('DELETE', f"/card/{c['id']}")
    for d in api('GET', '/dashboard'):
        if d['id'] not in ids['dashboards']: api('DELETE', f"/dashboard/{d['id']}")
    print('reset ok'); sys.exit()
json.dump({"cards": [c['id'] for c in api('GET', '/card')], "dashboards": [d['id'] for d in api('GET', '/dashboard')]}, open(ids_path, 'w'))
print('ok', open(ids_path).read()[:200])
