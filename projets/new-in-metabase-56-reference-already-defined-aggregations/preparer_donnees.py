#!/usr/bin/env python3
"""Données propres à « New in Metabase 56: Reference already defined aggregations » (049).
L'original part d'une question ad hoc sur la table Orders de la base d'exemple (éditeur de requête) : aucun objet à créer.
  python3 preparer_donnees.py            # contrôle : la table Orders et ses champs sont là -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions qu'une prise aurait enregistrées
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

meta = api('GET', '/database/1/metadata')
orders = next(t for t in meta['tables'] if t['name'] == 'ORDERS')
champs = {f['name']: f['id'] for f in orders['fields']}
if '--reset' in sys.argv:
    for c in api('GET', '/card'):
        if c.get('creator', {}).get('email', '').startswith('metabot'):
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()
ids = {'orders': orders['id'], 'champs': champs}
json.dump(ids, open(os.path.join(HERE, 'ids.json'), 'w'))
print('ok', ids)
