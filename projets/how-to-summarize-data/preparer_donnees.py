#!/usr/bin/env python3
"""Données propres à CETTE vidéo (« How to summarize data ») : l'original part de la base d'exemple seule
(tables Orders et Accounts), sans question ni tableau de bord préexistant. Rien à créer : on note seulement
l'état initial pour pouvoir le restaurer.
  python3 preparer_donnees.py            # une fois -> ids.json (plus grand id de question existant)
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions/tableaux de bord créés depuis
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
        if c['id'] > ids['max_card']: api('DELETE', f"/card/{c['id']}")
    for d in api('GET', '/dashboard'):
        if d['id'] > ids['max_dash']: api('DELETE', f"/dashboard/{d['id']}")
    print('reset ok'); sys.exit()

ids = {"max_card": max([c['id'] for c in api('GET', '/card')] or [0]),
       "max_dash": max([d['id'] for d in api('GET', '/dashboard')] or [0])}
json.dump(ids, open(ids_path, 'w'))
print('ok', ids)
