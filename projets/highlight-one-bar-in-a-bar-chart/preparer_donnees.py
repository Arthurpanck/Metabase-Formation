#!/usr/bin/env python3
"""Données propres à CETTE vidéo (« Highlight one bar in a bar chart », 026) : la question enregistrée « Gizmos »
(collection racine « Notre analyse ») que l'original montre terminée de 5,8 à 26,5 s, puis dans les éléments récents.
La question de la démo (Products, Nombre par Category) n'est jamais enregistrée.
  python3 preparer_donnees.py            # création (une fois) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime ce qui a été créé depuis, remet « Gizmos » à l'état voulu
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE). IDs de champs = base d'exemple Metabase 0.65.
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

PRODUCTS, CATEGORY = 3, 18
NOM_A, NOM_B = 'Gizmos', 'Hors Gizmos'
# couleurs choisies dans la palette 0.65 pendant la démo (mêmes pastilles que l'original : turquoise très clair / orange)
COULEUR_A = os.environ.get('COULEUR_A', '#ED8535')
COULEUR_B = os.environ.get('COULEUR_B', '#C7EAEA')
cat = ["field", CATEGORY, None]
CARTE = {
    "name": "Gizmos", "display": "bar", "collection_id": None,
    "dataset_query": {"database": 1, "type": "query", "query": {"source-table": PRODUCTS, "breakout": [cat],
        "aggregation": [
            ["aggregation-options", ["count-where", ["=", cat, "Gizmo"]], {"name": NOM_A, "display-name": NOM_A}],
            ["aggregation-options", ["count-where", ["!=", cat, "Gizmo"]], {"name": NOM_B, "display-name": NOM_B}]]}},
    "visualization_settings": {"version": 2, "graph.dimensions": ["CATEGORY"], "graph.metrics": [NOM_A, NOM_B],
        "stackable.stack_type": "stacked",
        "series_settings": {NOM_A: {"color": COULEUR_A}, NOM_B: {"color": COULEUR_B}}},
}
ids_path = os.path.join(HERE, 'ids.json')

if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card'):
        if c['id'] not in ids['cards']: api('DELETE', f"/card/{c['id']}")
    for d in api('GET', '/dashboard'):
        if d['id'] not in ids['dashboards']: api('DELETE', f"/dashboard/{d['id']}")
    api('PUT', f"/card/{ids['gizmos']}", {k: CARTE[k] for k in ('name', 'display', 'dataset_query', 'visualization_settings')})
    print('reset ok'); sys.exit()

g = next((c for c in api('GET', '/card') if c['name'] == 'Gizmos'), None)
g = api('PUT', f"/card/{g['id']}", CARTE) if g else api('POST', '/card', CARTE)
json.dump({"gizmos": g['id'], "cards": [c['id'] for c in api('GET', '/card')],
           "dashboards": [d['id'] for d in api('GET', '/dashboard')]}, open(ids_path, 'w'))
print('ok', open(ids_path).read()[:200])
