#!/usr/bin/env python3
"""Données propres à CETTE vidéo : les 3 questions déjà présentes dans l'original + le tableau de bord vide.
  python3 preparer_donnees.py            # création (une fois) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : vide le tableau de bord, supprime les questions
                                         # créées par la prise précédente, retire lien public & abonnements
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE). IDs de champs = base d'exemple Metabase.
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

# champs de la base d'exemple (vérifier avec GET /api/table/<id>/query_metadata si la version change)
ORDERS, CREATED_AT, TOTAL, PRODUCT_ID, CATEGORY = 2, 13, 5, 14, 18
ids_path = os.path.join(HERE, 'ids.json')

if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    api('PUT', f"/dashboard/{ids['dash']}", {"dashcards": [], "parameters": [], "width": "full", "archived": False})
    for c in api('GET', '/card'):
        if c['id'] not in (ids['q1'], ids['q2'], ids['q3']) and c['name'].startswith('Orders'):
            api('DELETE', f"/card/{c['id']}")
    d = api('GET', f"/dashboard/{ids['dash']}")
    if d.get('public_uuid'): api('DELETE', f"/dashboard/{ids['dash']}/public_link")
    for s in api('GET', '/pulse'): api('PUT', f"/pulse/{s['id']}", {"archived": True})
    print('reset ok'); sys.exit()

CA = ["field", CREATED_AT, {"temporal-unit": "month"}]
q1 = api('POST', '/card', {"name": "Nombre de commandes par mois", "display": "smartscalar", "visualization_settings": {},
    "dataset_query": {"database": 1, "type": "query", "query": {"source-table": ORDERS, "aggregation": [["count"]], "breakout": [CA],
                      "filter": ["time-interval", ["field", CREATED_AT, None], -12, "month"]}}, "collection_id": None})
q2 = api('POST', '/card', {"name": "Chiffre d'affaires et commandes dans le temps", "display": "combo",
    "dataset_query": {"database": 1, "type": "query", "query": {"source-table": ORDERS,
        "aggregation": [["aggregation-options", ["sum", ["field", TOTAL, None]], {"name": "revenue", "display-name": "Chiffre d'affaires"}],
                        ["aggregation-options", ["count"], {"name": "orders", "display-name": "Nombre de commandes"}]], "breakout": [CA]}},
    "visualization_settings": {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["revenue", "orders"],
        "series_settings": {"revenue": {"display": "line", "axis": "left", "color": "#88BF4D"}, "orders": {"display": "bar", "axis": "right", "color": "#7172AD"}},
        "graph.x_axis.title_text": "Date de commande"}, "collection_id": None})
q3 = api('POST', '/card', {"name": "Total des commandes par catégorie", "display": "pie", "visualization_settings": {},
    "dataset_query": {"database": 1, "type": "query", "query": {"source-table": ORDERS, "aggregation": [["count"]],
                      "breakout": [["field", CATEGORY, {"source-field": PRODUCT_ID}]]}}, "collection_id": None})
d = api('POST', '/dashboard', {"name": "Tableau de bord génial", "collection_id": None})
api('PUT', f"/dashboard/{d['id']}", {"width": "full"})
json.dump({"q1": q1['id'], "q2": q2['id'], "q3": q3['id'], "dash": d['id']}, open(ids_path, 'w'))
print('ok', open(ids_path).read())
