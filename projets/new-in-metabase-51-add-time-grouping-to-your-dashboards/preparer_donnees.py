#!/usr/bin/env python3
"""Données de « New in Metabase 51: Add time grouping to your dashboards » (034), rejoué en 0.65 en français.

L'original filme un tableau de bord « E-commerce insights » (collection Examples) de 8 cartes, en deux parties :
  A (0-22,9 s)  le tableau de bord a déjà un filtre « Time interval » (regroupement temporel, valeur Month) ;
  B (22,9-37,5) le même tableau de bord SANS filtre : on crée le filtre « Time grouping » et on le relie aux cartes.
On crée donc deux tableaux de bord identiques nommés « Aperçu e-commerce » (A avec le filtre, B sans), la coupe de
22,9 s passe de l'un à l'autre (goto).

Les données d'exemple 0.65 sont exactement celles de l'original décalées de +3 ans (septembre 2027 = 43 988,54 comme
septembre 2024 dans l'original) : toutes les questions sont filtrées sur 2025-10-01 → 2027-09-30 (oct. 2022 → sept. 2024).
Mesures relevées sur l'original : barres « Number of orders » = somme de Quantity (axe droit), ligne pointillée
« Revenue » = somme de Total ; « Orders quantity » a la forme du nombre de commandes ; le tableau croisé = somme de
Subtotal par source (1 531,78 en oct. 2022 = Affiliate).

  python3 preparer_donnees.py            # création (une fois) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : retire le filtre et les liaisons du tableau de bord B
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
# filtre de A nommé comme celui que la partie B crée (« Regroupement temporel ») : un seul nom dans toute la vidéo
# (refonte 2026-12 du début ; l'original l'appelait « Time interval »)
PARAM_A = {"id": "a7c3e9f1", "name": "Regroupement temporel", "slug": "regroupement_temporel", "type": "temporal-unit",
           "sectionId": "temporal-unit", "default": "month"}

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
    api('PUT', f"/dashboard/{ids['dash_a']}", {"parameters": [PARAM_A],
                                                "dashcards": disposition(list(zip(ids['cartes'], ids['grille'])), PARAM_A['id'])})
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
dash = {}
for k, param in (('dash_a', PARAM_A), ('dash_b', None)):
    d = api('POST', '/dashboard', {"name": "Aperçu e-commerce", "collection_id": COLL})
    api('PUT', f"/dashboard/{d['id']}", {"width": "fixed", "parameters": [param] if param else [],
        "dashcards": disposition(list(zip(c, GRILLE)), param['id'] if param else None)})
    dash[k] = d['id']
# « Avant » (refonte du début) : collection « Ventes » où la même question est dupliquée pour chaque période
ventes = api('POST', '/collection', {"name": "Ventes", "parent_id": COLL})['id']
copies = []
for nom, unite in (("semaine", "week"), ("mois", "month"), ("trimestre", "quarter"), ("année", "year")):
    copies.append(api('POST', '/card', {"name": f"Chiffre d'affaires par {nom}", "display": "line", "collection_id": ventes,
        "visualization_settings": {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["sum"]},
        "dataset_query": {"database": 1, "type": "query", "query": {"source-table": ORDERS,
            "aggregation": [["sum", ["field", TOTAL, None]]], "breakout": [["field", CREATED_AT, {"temporal-unit": unite}]],
            "filter": PERIODE}}})['id'])
json.dump({**dash, "cartes": c, "grille": GRILLE, "ventes": ventes, "copies": copies}, open(ids_path, 'w'))
try: api('POST', '/search/force-reindex')
except Exception as e: print('reindex :', e)
print('ok', open(ids_path).read())
