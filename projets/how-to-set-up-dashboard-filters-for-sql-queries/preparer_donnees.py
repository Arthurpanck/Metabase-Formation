#!/usr/bin/env python3
"""Données propres à la vidéo 044 « How to set up dashboard filters for SQL queries » (Metabase 0.65.6.2, base d'exemple SQLite).
Objets déjà présents dans l'original, noms traduits :
  - « Commandes par catégorie et par mois » (éditeur de requête : Orders, 12 derniers mois, nombre par Product → Category et mois)
  - « Question SQL » (SQL natif sans variable, aires empilées : quantité par semaine et par catégorie)
  - « Tableau de bord des commandes » avec ces deux cartes côte à côte (sans filtre au départ)
  - « Tableau de bord des comptes » vide (destination des deux questions créées dans la vidéo)
  - « Entonnoir de prospects » (SQL : UNION de trois questions enregistrées « Prospects », « Contactés », « Convertis »)
  python3 preparer_donnees.py            # création (une fois) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : vide le tableau de bord des comptes, retire le filtre du tableau
                                         # de bord des commandes, supprime les questions créées par la prise précédente
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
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

def champ(table, nom):
    for t in api('GET', '/database/1/metadata')['tables']:
        if t['name'] == table:
            for f in t['fields']:
                if f['name'] == nom: return t['id'], f['id']
    raise SystemExit(f'champ introuvable {table}.{nom}')

ORDERS, CREATED_AT = champ('ORDERS', 'CREATED_AT')
_, PRODUCT_ID = champ('ORDERS', 'PRODUCT_ID')
_, CATEGORY = champ('PRODUCTS', 'CATEGORY')
ids_path = os.path.join(HERE, 'ids.json')
FIXES = ('q_cmd', 'q_sql', 'q_prospects', 'q_contactes', 'q_convertis', 'q_entonnoir')

if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    gardees = {ids[k] for k in FIXES}
    for c in api('GET', '/card'):
        if c['id'] > max(gardees):   # questions créées par une prise (les exemples de Metabase restent)
            api('DELETE', f"/card/{c['id']}")
    api('PUT', f"/dashboard/{ids['dash_comptes']}", {"dashcards": [], "parameters": [], "tabs": [], "width": "full"})
    d = api('GET', f"/dashboard/{ids['dash_cmd']}")
    # au départ, une seule carte (comme l'original) : la « Question SQL » est ajoutée par le scénario à 13,75 s, hors champ
    dcs = [{k: dc[k] for k in ('id', 'card_id', 'row', 'col', 'size_x', 'size_y', 'visualization_settings')} | {"parameter_mappings": []}
           for dc in d['dashcards'] if dc['card_id'] == ids['q_cmd']]
    api('PUT', f"/dashboard/{ids['dash_cmd']}", {"dashcards": dcs, "parameters": [], "width": "full"})
    print('reset ok'); sys.exit()

q_cmd = api('POST', '/card', {"name": "Commandes par catégorie et par mois", "display": "line", "collection_id": None,
    "visualization_settings": {"graph.dimensions": ["CREATED_AT", "CATEGORY"], "graph.metrics": ["count"]},
    "dataset_query": {"database": 1, "type": "query", "query": {"source-table": ORDERS, "aggregation": [["count"]],
        "breakout": [["field", CATEGORY, {"source-field": PRODUCT_ID}], ["field", CREATED_AT, {"temporal-unit": "month"}]],
        "filter": ["time-interval", ["field", CREATED_AT, None], -12, "month"]}}})

SQL = """SELECT
  date(orders.created_at, 'weekday 0', '-6 days') as semaine,
  products.category as categorie,
  SUM(orders.quantity) as quantite
FROM
  orders join products on orders.product_id = products.id
GROUP BY
  semaine, categorie;"""
q_sql = api('POST', '/card', {"name": "Question SQL", "display": "area", "collection_id": None,
    "visualization_settings": {"graph.dimensions": ["semaine", "categorie"], "graph.metrics": ["quantite"],
                               "stackable.stack_type": "stacked", "graph.x_axis.title_text": "Semaine",
                               "graph.y_axis.title_text": "Quantité"},
    "dataset_query": {"database": 1, "type": "native", "native": {"query": SQL, "template-tags": {}}}})

def sql_card(nom, sql, tags=None):
    return api('POST', '/card', {"name": nom, "display": "table", "collection_id": None, "visualization_settings": {},
        "dataset_query": {"database": 1, "type": "native", "native": {"query": sql, "template-tags": tags or {}}}})
# étapes de l'entonnoir (mêmes valeurs que l'original)
q_p = sql_card("Prospects", 'select 18760 as "nombre"')
q_c = sql_card("Contactés", 'select 13856 as "nombre"')
q_v = sql_card("Convertis", 'select 6350 as "ajuste"')
tp, tc, tv = f"#{q_p['id']}-prospects", f"#{q_c['id']}-contactes", f"#{q_v['id']}-convertis"
ENTONNOIR = (f"""select 'Prospects' as etape, "nombre" as nb from {{{{{tp}}}}}
UNION
select 'Contactés' as etape, "nombre" as nb from {{{{{tc}}}}}
UNION
select 'Convertis' as etape, "ajuste" as nb from {{{{{tv}}}}}
order by nb desc;""")
tags = {t: {"id": t, "name": t, "display-name": t, "type": "card", "card-id": q['id']} for t, q in ((tp, q_p), (tc, q_c), (tv, q_v))}
q_e = sql_card("Entonnoir de prospects", ENTONNOIR, tags)

d_cmd = api('POST', '/dashboard', {"name": "Tableau de bord des commandes", "collection_id": None})
api('PUT', f"/dashboard/{d_cmd['id']}", {"width": "full", "dashcards": [
    {"id": -1, "card_id": q_cmd['id'], "row": 0, "col": 0, "size_x": 12, "size_y": 8, "parameter_mappings": [], "visualization_settings": {}},
    {"id": -2, "card_id": q_sql['id'], "row": 0, "col": 12, "size_x": 12, "size_y": 8, "parameter_mappings": [], "visualization_settings": {}}]})
d_cpt = api('POST', '/dashboard', {"name": "Tableau de bord des comptes", "collection_id": None})
api('PUT', f"/dashboard/{d_cpt['id']}", {"width": "full"})
ids = {"q_cmd": q_cmd['id'], "q_sql": q_sql['id'], "q_prospects": q_p['id'], "q_contactes": q_c['id'], "q_convertis": q_v['id'],
       "q_entonnoir": q_e['id'], "dash_cmd": d_cmd['id'], "dash_comptes": d_cpt['id'],
       "champs": {"orders_created_at": CREATED_AT, "product_id": PRODUCT_ID, "category": CATEGORY}}
for k, v in (("accounts_plan", 'PLAN'), ("accounts_created_at", 'CREATED_AT')):
    ids["champs"][k] = champ('ACCOUNTS', v)[1]
json.dump(ids, open(ids_path, 'w'), indent=1)
print('ok', json.dumps(ids))
