#!/usr/bin/env python3
"""Données de la section « Types de filtres et regroupement temporel », insérée dans la vidéo Débutant 15
(« Filtres de tableau de bord Metabase : créer, relier et configurer »), à la place de l'ancienne vidéo 16.

Reprend le tableau de bord de la vidéo 16 (projet new-in-metabase-51-add-time-grouping-to-your-dashboards) : 8 questions
groupées par mois, sur oct. 2025 -> sept. 2027. Un seul tableau de bord, SANS filtre, nommé « Ventes au fil du temps »
(pas « Aperçu e-commerce » : ce nom désigne déjà le tableau de bord d'exemple du début de la vidéo 15).

  python3 preparer_donnees.py            # création (une fois) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : retire le filtre et les liaisons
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

ORDERS, CREATED_AT, TOTAL, SUBTOTAL, DISCOUNT, QUANTITY, PRODUCT_ID, USER_ID, CATEGORY, SOURCE = 2, 13, 5, 10, 3, 2, 14, 11, 18, 30
ids_path = os.path.join(HERE, 'ids.json')

def cible(): return ["dimension", ["field", CREATED_AT, {"base-type": "type/DateTime", "temporal-unit": "month"}], {"stage-number": 0}]

def disposition(cartes, param=None):
    out = []
    for i, (cid, (col, row, w, h)) in enumerate(cartes):
        out.append({"id": -(i + 1), "card_id": cid, "col": col, "row": row, "size_x": w, "size_y": h,
                    "parameter_mappings": [{"card_id": cid, "parameter_id": param, "target": cible()}] if param else [],
                    "visualization_settings": {}})
    return out

if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    api('PUT', f"/dashboard/{ids['dash_b']}", {"parameters": [], "dashcards": disposition(list(zip(ids['cartes'], ids['grille'])))})
    print('reset ok'); sys.exit()

COLL = 2   # collection d'exemple « Examples » de la 0.65, renommée « Exemples »
try: api('PUT', f'/collection/{COLL}', {"name": "Exemples"})
except Exception as e: print('renommage collection :', e)

CA_M = ["field", CREATED_AT, {"temporal-unit": "month"}]
CAT = ["field", CATEGORY, {"source-field": PRODUCT_ID}]
PERIODE = ["between", ["field", CREATED_AT, None], "2025-10-01", "2027-09-30"]
COUL = {"Doohickey": {"color": "#F2A4B5"}, "Gadget": {"color": "#9B8FC9"}, "Gizmo": {"color": "#F7D97B"}, "Widget": {"color": "#6EA8E6"}}

# Chiffre d'affaires et Remise : 6 derniers mois seulement (avril → sept. 2024 dans l'original : 256 520,85 et
# 1 365,19 $ en vue Année, « N/A vs previous year »)
SIX_MOIS = ["between", ["field", CREATED_AT, None], "2027-04-01", "2027-09-30"]
def carte(nom, display, agg, breakout, vs, filtre=PERIODE):
    return api('POST', '/card', {"name": nom, "display": display, "collection_id": COLL, "visualization_settings": vs,
        "dataset_query": {"database": 1, "type": "query", "query": {"source-table": ORDERS, "aggregation": agg,
                          "breakout": breakout, "filter": filtre}}})['id']

c = []
c.append(carte("Chiffre d'affaires et commandes dans le temps", "combo",
    [["sum", ["field", TOTAL, None]], ["sum", ["field", QUANTITY, None]]], [CA_M],
    {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["sum", "sum_2"],
     "series_settings": {"sum": {"display": "line", "axis": "left", "color": "#5B5E9E", "line.style": "dotted", "line.size": "M",
                                 "line.marker_enabled": False, "title": "Chiffre d'affaires"},
                         "sum_2": {"display": "bar", "axis": "right", "color": "#88BF4D", "title": "Nombre de commandes"}},
     "graph.x_axis.title_text": "Date des commandes", "graph.y_axis.title_text": "Chiffre d'affaires"}))
c.append(carte("Chiffre d'affaires", "smartscalar", [["sum", ["field", TOTAL, None]]], [CA_M], {}, SIX_MOIS))
c.append(carte("Remise", "smartscalar", [["sum", ["field", DISCOUNT, None]]], [CA_M],
    {"column_settings": {'["name","sum"]': {"number_style": "currency", "currency": "USD"}}}, SIX_MOIS))
c.append(carte("Valeur des commandes dans le temps", "bar", [["sum", ["field", TOTAL, None]]], [CA_M, CAT],
    {"graph.dimensions": ["CREATED_AT", "CATEGORY"], "graph.metrics": ["sum"], "stackable.stack_type": "stacked",
     "series_settings": COUL, "graph.x_axis.title_text": ""}))
c.append(carte("Quantité de commandes", "area", [["count"]], [CA_M],
    {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["count"], "graph.show_trendline": True,
     "series_settings": {"count": {"color": "#509EE3"}}, "graph.y_axis.title_text": ""}))
c.append(carte("Commandes selon la source", "pivot", [["sum", ["field", SUBTOTAL, None]]],
    [CA_M, ["field", SOURCE, {"source-field": USER_ID}]],
    {"pivot_table.column_split": {"rows": ["CREATED_AT"], "columns": ["SOURCE"], "values": ["sum"]}}))
c.append(carte("Nombre de commandes par catégorie", "line", [["count"]], [CA_M, CAT],
    {"graph.dimensions": ["CREATED_AT", "CATEGORY"], "graph.metrics": ["count"], "series_settings": COUL,
     "graph.x_axis.title_text": ""}))
c.append(carte("Chiffre d'affaires par catégorie dans le temps", "area", [["sum", ["field", TOTAL, None]]], [CA_M, CAT],
    {"graph.dimensions": ["CREATED_AT", "CATEGORY"], "graph.metrics": ["sum"], "stackable.stack_type": "normalized",
     "series_settings": COUL, "graph.x_axis.title_text": ""}))

GRILLE = [(0, 0, 18, 7), (18, 0, 6, 4), (18, 4, 6, 3), (0, 7, 12, 7), (12, 7, 12, 7), (0, 14, 24, 7), (0, 21, 12, 7), (12, 21, 12, 7)]
d = api('POST', '/dashboard', {"name": "Ventes au fil du temps", "collection_id": COLL})
api('PUT', f"/dashboard/{d['id']}", {"width": "fixed", "parameters": [], "dashcards": disposition(list(zip(c, GRILLE)))})
json.dump({"dash_b": d['id'], "cartes": c, "grille": GRILLE}, open(ids_path, 'w'))
try: api('POST', '/search/force-reindex')
except Exception as e: print('reindex :', e)
print('ok', open(ids_path).read())
