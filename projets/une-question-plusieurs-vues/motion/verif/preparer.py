#!/usr/bin/env python3
"""Vérification des arguments de l'ouverture (« Visualiser autrement ») : prépare une question rangée dans une
collection et la pose sur DEUX tableaux de bord (A et B). Écrit ids.json à côté. Puis verif.js agit dans l'interface,
et controler.py relit l'API."""
import json, os, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = 'http://localhost:3000'
sid = open(os.path.join(HERE, '../../../../outils/metabase/session.txt')).read().strip()
def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
META = api('GET', '/database/1/metadata'); T = {t['name']: t for t in META['tables']}
champ = lambda t, n: next(f['id'] for f in T[t]['fields'] if f['name'] == n)
O, P = T['ORDERS']['id'], T['PRODUCTS']['id']
q = {"database": 1, "type": "query", "query": {"source-table": O, "aggregation": [["count"]],
     "breakout": [["field", champ('ORDERS', 'CREATED_AT'), {"temporal-unit": "month"}],
                  ["field", champ('PRODUCTS', 'CATEGORY'), {"source-field": champ('ORDERS', 'PRODUCT_ID')}]]}}
coll = api('POST', '/collection', {"name": "Vérif visualiser", "color": "#509EE3"})['id']
card = api('POST', '/card', {"name": "Commandes par mois et par catégorie", "display": "bar", "dataset_query": q,
                             "visualization_settings": {"stackable.stack_type": "stacked"}, "collection_id": coll})['id']
ids = {"collection": coll, "card": card}
for k in 'AB':
    d = api('POST', '/dashboard', {"name": f"Tableau {k}", "collection_id": coll})['id']
    api('PUT', f'/dashboard/{d}', {"dashcards": [{"id": -1, "card_id": card, "row": 0, "col": 0, "size_x": 12, "size_y": 8}]})
    ids[k] = d
json.dump(ids, open(os.path.join(HERE, 'ids.json'), 'w')); print(ids)
