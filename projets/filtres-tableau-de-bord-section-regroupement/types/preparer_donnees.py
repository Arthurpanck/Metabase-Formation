#!/usr/bin/env python3
"""Données des démos « 4 types de filtres » (Emplacement, Nombre, Booléen, ID), insérées après la section « Types de
filtres et regroupement temporel » de la vidéo Débutant « Filtres de tableau de bord ».

Part du tableau de bord « Ventes au fil du temps » de la section (../preparer_donnees.py, à lancer d'abord : ids.json)
et le met dans l'état de FIN de section : filtre « Regroupement temporel » relié aux 8 cartes (la valeur « Année » est
passée par l'URL de départ, config.json). Ajoute EN BAS (rangée 28, hors de l'image de fin de section) une 9ᵉ carte
« Comptes par offre » (table Accounts), seule à porter une colonne booléenne (« Active Subscription »).

  python3 preparer_donnees.py            # une fois -> ids.json (dash_b, cartes, carte_comptes)
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : ne garde que le filtre « Regroupement temporel »
"""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../../outils/metabase/session.txt'))).read().strip()
def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t

CREATED_AT, ACCOUNTS, PLAN = 13, 6, 43
ids_path = os.path.join(HERE, 'ids.json')
PARAM = {"id": "rg0a1b2c", "name": "Regroupement temporel", "slug": "regroupement_temporel",
         "type": "temporal-unit", "sectionId": "temporal-unit"}
cible = lambda: ["dimension", ["field", CREATED_AT, {"base-type": "type/DateTime", "temporal-unit": "month"}], {"stage-number": 0}]

def etat(ids):
    dc = []
    for i, (cid, (col, row, w, h)) in enumerate(zip(ids['cartes'], ids['grille'])):
        dc.append({"id": -(i + 1), "card_id": cid, "col": col, "row": row, "size_x": w, "size_y": h,
                   "parameter_mappings": [{"card_id": cid, "parameter_id": PARAM['id'], "target": cible()}],
                   "visualization_settings": {}})
    dc.append({"id": -9, "card_id": ids['carte_comptes'], "col": 0, "row": 28, "size_x": 12, "size_y": 6,
               "parameter_mappings": [], "visualization_settings": {}})
    api('PUT', f"/dashboard/{ids['dash_b']}", {"parameters": [PARAM], "dashcards": dc})

if '--reset' in sys.argv:
    etat(json.load(open(ids_path))); print('reset ok'); sys.exit()

ids = json.load(open(os.path.join(HERE, '../ids.json')))
COLL = 2
ids['carte_comptes'] = api('POST', '/card', {"name": "Comptes par offre", "display": "bar", "collection_id": COLL,
    "visualization_settings": {"graph.dimensions": ["PLAN"], "graph.metrics": ["count"], "graph.x_axis.title_text": "Offre",
                               "graph.y_axis.title_text": "Nombre de comptes", "graph.show_values": True,
                               "series_settings": {"count": {"color": "#509EE3"}}},
    "dataset_query": {"database": 1, "type": "query", "query": {"source-table": ACCOUNTS, "aggregation": [["count"]],
                      "breakout": [["field", PLAN, None]]}}})['id']
json.dump(ids, open(ids_path, 'w'))
etat(ids)
print('ok', open(ids_path).read())
