#!/usr/bin/env python3
"""Données propres à CETTE vidéo (018, « Conditional expressions with if »).
L'original travaille sur une question ad hoc (éditeur de requêtes sur Orders, base d'exemple) : aucun objet
enregistré n'est nécessaire, la question de départ est passée par l'URL (scenes.js).
  python3 preparer_donnees.py            # vérifie les champs utilisés -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions créées par une prise précédente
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
    for c in api('GET', '/card'):
        if c['name'].startswith('Orders'):
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

meta = api('GET', '/table/2/query_metadata')
assert meta['name'] == 'ORDERS', meta['name']
champs = {f['name']: f['id'] for f in meta['fields']}
json.dump({"orders": 2, "discount": champs['DISCOUNT']}, open(ids_path, 'w'))
print('ok', open(ids_path).read())
