#!/usr/bin/env python3
"""Données de « Répartition et total sur un même graphique, sans SQL » (création, Metabase 0.65.9 FR).

Collection « Ventes », tableau de bord « Suivi des ventes 2026 » (pleine largeur), deux questions côte à côte :
  « Chiffre d'affaires par catégorie »  Somme de Total par Date de commande : Mois et Produit → Catégorie, 2026,
                                        barres empilées (la répartition)
  « Clients par mois »                  Nombre de valeurs distinctes de Client par mois, 2026, courbe (le total global)
Les noms de champs de la base d'exemple sont francisés (comme `filtres-tableau-section-question`) : « Date de commande »,
« Produit → Catégorie », « Client », « Total » ; nombres au format français.

  python3 preparer_donnees.py            # création (une fois) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : questions et tableau de bord remis à l'état de départ
"""
import json, os, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:800]}')


# base d'exemple 0.65.9 (GET /api/table/2/query_metadata)
ORDERS = 2
O_USER, O_PRODUCT, O_SUBTOTAL, O_TOTAL, O_CREATED, O_QTY = 11, 14, 10, 5, 13, 2
P_TITLE, P_CATEGORY, P_VENDOR, P_PRICE, P_RATING = 17, 18, 34, 44, 16


def fk(f, via): return ["field", f, {"source-field": via}]
def fld(f, **o): return ["field", f, o or None]


MOIS = fld(O_CREATED, **{"temporal-unit": "month"})
ANNEE_2026 = ["between", fld(O_CREATED), "2026-01-01", "2026-12-31"]


def mbql(q): return {"database": 1, "type": "query", "query": {"source-table": ORDERS, "filter": ANNEE_2026, **q}}


CARTES = {
    'ca_cat': {"name": "Chiffre d'affaires par catégorie", "display": "bar",
               "dataset_query": mbql({"aggregation": [["sum", fld(O_TOTAL)]], "breakout": [MOIS, fk(P_CATEGORY, O_PRODUCT)]}),
               "visualization_settings": {"stackable.stack_type": "stacked"}},
    'clients': {"name": "Clients par mois", "display": "line",
                "dataset_query": mbql({"aggregation": [["distinct", fld(O_USER)]], "breakout": [MOIS]}),
                "visualization_settings": {}},
}

NOMS_CHAMPS = {P_TITLE: "Titre", P_CATEGORY: "Catégorie", P_VENDOR: "Fournisseur", P_PRICE: "Prix", P_RATING: "Note",
               O_PRODUCT: "Produit", O_USER: "Client", O_QTY: "Quantité", O_CREATED: "Date de commande",
               O_SUBTOTAL: "Sous-total", O_TOTAL: "Total", 6: "Taxe", 3: "Remise", 15: "EAN", 63: "Date de création"}
FORMAT_FR = {"value": {"type/Number": {"number_separators": ", "},
                       "type/Temporal": {"date_style": "MMMM, YYYY", "date_abbreviate": False, "time_style": "HH:mm"}}}


def dashcards(ids):
    c = ids['cartes']
    return [{"id": -1, "card_id": c['ca_cat'], "row": 0, "col": 0, "size_x": 12, "size_y": 11, "series": [],
             "parameter_mappings": [], "visualization_settings": {}},
            {"id": -2, "card_id": c['clients'], "row": 0, "col": 12, "size_x": 12, "size_y": 11, "series": [],
             "parameter_mappings": [], "visualization_settings": {}}]


def remettre(ids):
    api('PUT', '/setting/custom-formatting', FORMAT_FR)
    for f, nom in NOMS_CHAMPS.items():
        api('PUT', f'/field/{f}', {"display_name": nom})
    for k, v in CARTES.items():
        api('PUT', f"/card/{ids['cartes'][k]}", {**v, "archived": False, "description": None})
    api('PUT', f"/dashboard/{ids['dash']}", {"dashcards": [], "parameters": []})
    api('PUT', f"/dashboard/{ids['dash']}", {"name": "Suivi des ventes 2026", "dashcards": dashcards(ids), "parameters": [],
                                             "collection_id": ids['coll'], "width": "full", "description": None,
                                             "archived": False})
    # questions créées pendant une prise précédente (méthode C enregistrée) : à la corbeille
    for c in api('GET', '/card'):
        if c.get('collection_id') == ids['coll'] and c['id'] not in ids['cartes'].values() and not c.get('archived'):
            api('PUT', f"/card/{c['id']}", {"archived": True})


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    remettre(ids)
    print('reset ok', json.dumps(ids)); sys.exit()

ids = {'cartes': {}}
ids['coll'] = api('POST', '/collection', {"name": "Ventes", "color": "#509EE3"})['id']
for k, v in CARTES.items():
    ids['cartes'][k] = api('POST', '/card', {**v, "collection_id": ids['coll']})['id']
ids['dash'] = api('POST', '/dashboard', {"name": "Suivi des ventes 2026", "collection_id": ids['coll']})['id']
json.dump(ids, open(ids_path, 'w'), indent=1)
remettre(ids)
print('ok', json.dumps(ids))
