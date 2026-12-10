#!/usr/bin/env python3
"""Données de « Une question, plusieurs vues sur un tableau de bord » (Débutant), Metabase 0.65.x FR.

Collection « Équipe commerciale », tableau de bord « Suivi des ventes » :
  à gauche (grande carte) : « Commandes par mois et par catégorie » (barres empilées, 12 derniers mois)
                            = la question que la vidéo affiche autrement avec « Visualiser autrement » ;
  à droite                : « Chiffre d'affaires » (nombre) et « Commandes par source » (barres horizontales).
Noms de champs traduits (Catégorie, Date de commande…) : rien d'anglais à l'écran.

  python3 preparer_donnees.py            # création (une fois) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise (questions et tableau de bord remis à l'état de départ)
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


# identifiants de la base d'exemple, relus par nom (GET /api/database/1/metadata) : robustes d'une version à l'autre
META = api('GET', '/database/1/metadata')
TAB = {t['name']: t for t in META['tables']}
def table(n): return TAB[n]['id']
def champ(t, n): return next(f['id'] for f in TAB[t]['fields'] if f['name'] == n)
PEOPLE, ORDERS, PRODUCTS = table('PEOPLE'), table('ORDERS'), table('PRODUCTS')
O_PRODUCT, O_USER, O_TOTAL, O_CREATED = (champ('ORDERS', n) for n in ('PRODUCT_ID', 'USER_ID', 'TOTAL', 'CREATED_AT'))
P_CATEGORY = champ('PRODUCTS', 'CATEGORY')
U_SOURCE = champ('PEOPLE', 'SOURCE')


def fk(f, via): return ["field", f, {"source-field": via}]
def fld(f, **o): return ["field", f, o or None]
def mbql(q, table=ORDERS): return {"database": 1, "type": "query", "query": {"source-table": table, **q}}
def carte(nom, display, dq, vs=None):
    return {"name": nom, "display": display, "dataset_query": dq, "visualization_settings": vs or {}, "description": None}


DOUZE_MOIS = ["time-interval", fld(O_CREATED), -12, "month"]
CARTES = {
    'cmd': carte("Commandes par mois et par catégorie", "bar",
                 mbql({"aggregation": [["count"]],
                       "breakout": [fld(O_CREATED, **{"temporal-unit": "month"}), fk(P_CATEGORY, O_PRODUCT)],
                       "filter": DOUZE_MOIS}),
                 {"graph.dimensions": ["CREATED_AT", "CATEGORY"], "graph.metrics": ["count"],
                  "stackable.stack_type": "stacked", "graph.x_axis.title_text": "Mois",
                  "graph.y_axis.title_text": "Commandes"}),
    'ca': carte("Chiffre d'affaires", "scalar",
                mbql({"aggregation": [["sum", fld(O_TOTAL)]], "filter": DOUZE_MOIS}),
                {"column_settings": {'["name","sum"]': {"decimals": 0, "suffix": " €"}}}),
    'src': carte("Commandes par source", "row",
                 mbql({"aggregation": [["count"]], "breakout": [fk(U_SOURCE, O_USER)], "filter": DOUZE_MOIS,
                       "order-by": [["desc", ["aggregation", 0]]]}),
                 {"graph.dimensions": ["SOURCE"], "graph.metrics": ["count"], "graph.x_axis.title_text": "Source",
                  "graph.y_axis.title_text": "Commandes"}),
}


def dc(i, k, ids, row, col, sx, sy):
    return {"id": i, "card_id": ids['cartes'][k], "row": row, "col": col, "size_x": sx, "size_y": sy,
            "parameter_mappings": [], "series": [], "visualization_settings": {}, "inline_parameters": []}


def etat_depart(ids):
    D = [dc(-1, 'cmd', ids, 0, 0, 15, 8), dc(-2, 'ca', ids, 0, 15, 9, 3), dc(-3, 'src', ids, 3, 15, 9, 5)]
    api('PUT', f"/dashboard/{ids['dash']}", {"dashcards": [], "parameters": []})
    api('PUT', f"/dashboard/{ids['dash']}", {"name": "Suivi des ventes", "dashcards": D, "parameters": [],
                                             "collection_id": ids['coll'], "width": "full", "description": None,
                                             "archived": False})


NOMS_CHAMPS = {P_CATEGORY: "Catégorie", O_CREATED: "Date de commande", O_TOTAL: "Total", U_SOURCE: "Source",
               O_PRODUCT: "Produit", O_USER: "Client"}
FORMAT_FR = {"value": {"type/Number": {"number_separators": ", "},
                       "type/Temporal": {"date_style": "MMMM, YYYY", "date_abbreviate": True, "time_style": "HH:mm"}}}


def remettre(ids):
    api('PUT', '/setting/custom-formatting', FORMAT_FR)
    for f, nom in NOMS_CHAMPS.items():
        api('PUT', f'/field/{f}', {"display_name": nom})
    for k, v in CARTES.items():
        api('PUT', f"/card/{ids['cartes'][k]}", {x: v[x] for x in ('name', 'display', 'dataset_query', 'visualization_settings')})
    etat_depart(ids)


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    remettre(ids)
    print('reset ok', ids['dash']); sys.exit()

ids = {'cartes': {}}
ids['coll'] = api('POST', '/collection', {"name": "Équipe commerciale", "color": "#509EE3"})['id']
for k, v in CARTES.items():
    ids['cartes'][k] = api('POST', '/card', {**v, "collection_id": ids['coll']})['id']
ids['dash'] = api('POST', '/dashboard', {"name": "Suivi des ventes", "collection_id": ids['coll']})['id']
json.dump(ids, open(ids_path, 'w'), indent=1)
remettre(ids)
api('POST', '/search/force-reindex')
print('ok', json.dumps(ids))
