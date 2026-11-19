#!/usr/bin/env python3
"""Données propres à CETTE vidéo (032, « New in Metabase 56: Filters on dashboard cards and in headings ») :
le tableau de bord « Totaux des commandes » de l'original (Order Totals), avec ses 3 questions, ses 2 en-têtes
et les 2 filtres déjà posés SUR des cartes (« Trimestres » sur le cumul, « Catégorie » sur les ventes quotidiennes).
Le filtre « Date » de l'en-tête est créé PENDANT la vidéo : il n'existe pas au départ.
  python3 preparer_donnees.py            # création (une fois) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : remet le tableau de bord dans l'état de départ
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE). IDs de champs = base d'exemple Metabase 0.65.6.1.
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

ORDERS, CREATED_AT, TOTAL, PRODUCT_ID, CATEGORY = 2, 13, 5, 14, 18
ids_path = os.path.join(HERE, 'ids.json')
TXT = json.load(open(os.path.join(HERE, 'textes.json')))   # noms FR (titres, en-têtes, filtres)

def ca(unit): return ["field", CREATED_AT, {"temporal-unit": unit}]
CAT = ["field", CATEGORY, {"source-field": PRODUCT_ID}]

def questions():
    q1 = {"name": TXT['q1'], "display": "line", "collection_id": None,
          "dataset_query": {"database": 1, "type": "query", "query": {"source-table": ORDERS,
              "aggregation": [["aggregation-options", ["cum-sum", ["field", TOTAL, None]], {"name": "cumul", "display-name": TXT['q1_mesure']}]],
              "breakout": [ca("day-of-year"), ca("year")],
              "filter": ["between", ["field", CREATED_AT, {"temporal-unit": "day"}], TXT['annees'][0] + "-01-01", TXT['annees'][-1] + "-12-31"]}},
          "visualization_settings": {"version": 2, "graph.dimensions": ["CREATED_AT", "CREATED_AT_2"], "graph.metrics": ["cumul"],
              "graph.show_goal": True, "graph.goal_value": 100000, "graph.goal_label": TXT['objectif'],
              "graph.x_axis.title_text": TXT['q1_axe_x'], "graph.y_axis.title_text": TXT['q1_mesure'],
              "graph.x_axis.labels_enabled": False, "graph.y_axis.labels_enabled": False}}
    q2 = {"name": TXT['q2'], "display": "line", "collection_id": None,
          "dataset_query": {"database": 1, "type": "query", "query": {"source-table": ORDERS,
              "aggregation": [["aggregation-options", ["sum", ["field", TOTAL, None]], {"name": "ventes", "display-name": TXT['q2_mesure']}]],
              "breakout": [ca("month"), CAT]}},
          "visualization_settings": {"version": 2, "graph.dimensions": ["CREATED_AT", "CATEGORY"], "graph.metrics": ["ventes"],
              "graph.x_axis.labels_enabled": False, "graph.y_axis.labels_enabled": False}}
    q3 = {"name": TXT['q3'], "display": "bar", "collection_id": None,
          "dataset_query": {"database": 1, "type": "query", "query": {"source-table": ORDERS,
              "aggregation": [["aggregation-options", ["sum", ["field", TOTAL, None]], {"name": "ventes", "display-name": TXT['q2_mesure']}]],
              "breakout": [ca("month-of-year"), ca("year")],
              "filter": ["between", ["field", CREATED_AT, {"temporal-unit": "day"}], TXT['annees'][0] + "-01-01", TXT['annees'][-1] + "-12-31"]}},
          "visualization_settings": {"version": 2, "graph.dimensions": ["CREATED_AT", "CREATED_AT_2"], "graph.metrics": ["ventes"],
              "graph.x_axis.labels_enabled": False, "graph.y_axis.labels_enabled": False}}
    return q1, q2, q3

def entete(id_, row, texte, inline=()):
    return {"id": id_, "card_id": None, "row": row, "col": 0, "size_x": 24, "size_y": 1, "inline_parameters": list(inline),
            "parameter_mappings": [], "series": [],
            "visualization_settings": {"virtual_card": {"name": None, "display": "heading", "visualization_settings": {},
                                                        "dataset_query": {}, "archived": False},
                                       "text": texte, "dashcard.background": False}}

def etat_depart(ids):
    p_trim = {"id": "p_trim", "name": TXT['f_trim'], "slug": "trimestres", "type": "date/all-options", "sectionId": "date",
              "default": "exclude-quarters-2-3-4", "required": True}
    p_cat = {"id": "p_cat", "name": TXT['f_cat'], "slug": "categorie", "type": "string/=", "sectionId": "string"}
    if TXT.get('cat_defaut'): p_cat["default"] = TXT['cat_defaut']
    dashcards = [
        entete(-1, 0, TXT['entete1']),
        {"id": -2, "card_id": ids['q1'], "row": 1, "col": 0, "size_x": 12, "size_y": 8, "inline_parameters": ["p_trim"],
         "parameter_mappings": [{"parameter_id": "p_trim", "card_id": ids['q1'], "target": ["dimension", ["field", CREATED_AT, None]]}],
         "series": [], "visualization_settings": {}},
        {"id": -3, "card_id": ids['q2'], "row": 1, "col": 12, "size_x": 12, "size_y": 8, "inline_parameters": ["p_cat"],
         "parameter_mappings": [{"parameter_id": "p_cat", "card_id": ids['q2'], "target": ["dimension", CAT]}],
         "series": [], "visualization_settings": {}},
        entete(-4, 9, TXT['entete2']),
        {"id": -5, "card_id": ids['q3'], "row": 10, "col": 0, "size_x": 24, "size_y": 8, "inline_parameters": [],
         "parameter_mappings": [], "series": [], "visualization_settings": {}},
    ]
    api('PUT', f"/dashboard/{ids['dash']}", {"dashcards": [], "parameters": []})
    api('PUT', f"/dashboard/{ids['dash']}", {"name": TXT['dash'], "dashcards": dashcards, "parameters": [p_trim, p_cat],
                                             "width": "fixed", "archived": False, "auto_apply_filters": True})

if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    # questions des prises précédentes : on remet les 3 questions dans leur état d'origine
    for k, q in zip(('q1', 'q2', 'q3'), questions()):
        api('PUT', f"/card/{ids[k]}", q)
    etat_depart(ids)
    print('reset ok'); sys.exit()

q1, q2, q3 = (api('POST', '/card', q) for q in questions())
d = api('POST', '/dashboard', {"name": TXT['dash'], "collection_id": None})
ids = {"q1": q1['id'], "q2": q2['id'], "q3": q3['id'], "dash": d['id']}
json.dump(ids, open(ids_path, 'w'))
etat_depart(ids)
print('ok', ids)
