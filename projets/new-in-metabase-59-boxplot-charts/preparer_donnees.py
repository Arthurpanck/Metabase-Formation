#!/usr/bin/env python3
"""Données propres à « New in Metabase 59: Boxplot charts » (052).
L'original part d'une question ad hoc « Sum of Price by Category and Price » sur Products (config.json > start,
affichage boxplot) : aucun objet à créer. Seul réglage : Price en devise (l'original affiche « $180.00 »).
  python3 preparer_donnees.py            # contrôle + Price en devise -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : idem + supprime les questions qu'une prise aurait enregistrées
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
products = next(t for t in meta['tables'] if t['name'] == 'PRODUCTS')
champs = {f['name']: f['id'] for f in products['fields']}
# l'URL de départ (config.json > start) code les identifiants : table 3, CATEGORY 18, PRICE 44 (base d'exemple 0.65.6.2)
assert products['id'] == 3 and champs['CATEGORY'] == 18 and champs['PRICE'] == 44, (products['id'], champs)
api('PUT', f"/field/{champs['PRICE']}", {'semantic_type': 'type/Currency'})
if '--reset' in sys.argv:
    for c in api('GET', '/card'):
        if c.get('creator', {}).get('email', '').startswith('metabot'):
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()
ids = {'products': products['id'], 'champs': champs}
json.dump(ids, open(os.path.join(HERE, 'ids.json'), 'w'))
print('ok', ids)
