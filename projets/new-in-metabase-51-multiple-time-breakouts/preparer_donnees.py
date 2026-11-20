#!/usr/bin/env python3
"""Données de « New in Metabase 51: Multiple time breakouts » (072), rejoué en 0.65 en français.

L'original part d'une question enregistrée « YoY chart » (Our analytics) : Orders, somme de Total par Created At:
Mois de l'année et Created At: Année, en barres (séries 2022 → 2026). Les données d'exemple 0.65 sont celles de
l'original décalées de +3 ans (2025 → 2029). La suite de la démo construit des questions neuves (non enregistrées).

  python3 preparer_donnees.py            # création (une fois) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions créées par une prise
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

ORDERS, CREATED_AT, TOTAL = 2, 13, 5
ids_path = os.path.join(HERE, 'ids.json')
NOM = "Graphique annuel"

# heures au format 24 h (« 14:00 » et non « 2:00 PM ») : le tableau croisé affiche l'heure de la journée
api('PUT', '/setting/custom-formatting', {"value": {"type/Temporal": {"time_style": "HH:mm"}}})

if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card'):
        if c['id'] > ids['yoy']:
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

for c in api('GET', '/card'):
    if c['name'] == NOM: api('DELETE', f"/card/{c['id']}")
yoy = api('POST', '/card', {
    "name": NOM, "display": "bar", "collection_id": None,
    "visualization_settings": {"graph.dimensions": ["CREATED_AT_2", "CREATED_AT"], "graph.metrics": ["sum"]},
    "dataset_query": {"database": 1, "type": "query", "query": {"source-table": ORDERS,
        "aggregation": [["sum", ["field", TOTAL, None]]],
        "breakout": [["field", CREATED_AT, {"temporal-unit": "year"}], ["field", CREATED_AT, {"temporal-unit": "month-of-year"}]]}}})
json.dump({"yoy": yoy['id']}, open(ids_path, 'w'))
print('ok', yoy['id'])
