#!/usr/bin/env python3
"""Données propres à « How to use dashboard filters » (013).

Partie 1 (0-65,6 s) : l'original filme le tableau de bord d'exemple « E-commerce insights » (version cloud de 2024) :
onglets Overview / Portfolio performance / Demographics, 4 filtres vides Vendor / Date Range / Category / Location.
Metabase 0.65 installe un exemple voisin (« E-commerce Insights », filtres Date Range / Date Grouping / Product Category
(défaut : 4 catégories, requis) / Vendor, 3e onglet « Website Analysis »). On le TRADUIT et on le rapproche de l'original :
  - nom « Aperçu e-commerce » (comme la vidéo 002), onglets « Vue d'ensemble », « Performance du portefeuille », « Démographie » ;
  - filtres « Fournisseur », « Période », « Catégorie » (sans défaut, non requis), « Emplacement » (nouveau : État des clients) ;
    « Date Grouping » retiré ;
  - 3e onglet « Démographie » = les cartes « Revenue by state », « Product category orders per age group »,
    « Revenue per age group », « Revenue per individual age » (titres de section de l'original, traduits).
Partie 2-4 : « Tableau de bord formidable » (« Delightful Dashboard ») : 4 cartes, AUCUN filtre (ils sont ajoutés en vidéo).

  python3 preparer_donnees.py            # création (une fois, Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : filtres de l'exemple vides, tableau de bord formidable sans filtre
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE). MB_BASE / MB_IDS pour une instance de travail.
"""
import json, os, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.environ.get('MB_IDS', os.path.join(HERE, 'ids.json'))


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:400]}')


# base d'exemple 0.65.6 (GET /api/database/1/metadata)
ORDERS, PRODUCTS = 2, 3
O_ID, O_CREATED, O_QTY, O_PRODUCT, O_USER = 9, 13, 2, 14, 11
P_ID, P_TITLE, P_CATEGORY, P_STATE = 8, 17, 18, 1
EX = 1   # tableau de bord d'exemple

NOMS = {  # questions d'exemple visibles (mêmes traductions que les vidéos 001 / 002)
    15: "Chiffre d'affaires par trimestre", 34: "Remises accordées par trimestre", 30: "Clients uniques par mois",
    39: "Total des commandes ce trimestre", 17: "Objectif de chiffre d'affaires du trimestre",
    12: "Chiffre d'affaires et commandes dans le temps", 24: "Commandes par catégorie de produit",
    10: "Commandes par source et par trimestre", 13: "Chiffre d'affaires par catégorie de produit",
    20: "Total des commandes par catégorie de produit", 21: "Produits les plus vendus", 22: "Note moyenne des produits",
    7: "Répartition des produits", 8: "Montant des commandes et remise accordée", 18: "Commandes par catégorie et par âge",
    3: "Satisfaction client par catégorie", 5: "Réponses à l'enquête client", 38: "Répartition de la valeur des commandes par catégorie",
    2: "Chiffre d'affaires par État", 4: "Acheteurs par tranche d'âge", 28: "Chiffre d'affaires par tranche d'âge",
    33: "Chiffre d'affaires par âge", 19: "Nombre de commandes", 9: "Chiffre d'affaires", 1: "Commandes + Personnes",
    32: "Personnes avec âge",
}
TEXTES = {
    'Overall Business Health': "Santé globale de l'activité",
    'Business KPIs _look strong_ based on the consistent MoM revenue growth following the growth in the number of orders':
        "Les KPI de l'activité _sont solides_ : le chiffre d'affaires progresse chaque mois, au rythme du nombre de commandes",
    'Deeper Dive': 'Analyse approfondie',
    'Widget and Gizmo are our leading products, generating the most revenue and orders':
        "Widget et Gizmo sont nos produits phares : ils génèrent le plus de chiffre d'affaires et de commandes",
    'Top Performing Products': 'Produits les plus performants',
    'Find below a breakdown of products and their performance, filtered now for {{product_category}}':
        'Ci-dessous, la répartition des produits et leurs performances, filtrées sur {{categorie}}',
    'Customer Satisfaction': 'Satisfaction client',
    'Super important customer ratings for our products': 'Les notes de nos clients, essentielles pour nos produits',
}
P_DATE, P_GROUP, P_CAT, P_VENDOR, P_LOC = '81cd957', 'efd919c7', '9d9cddd4', '1ebab259', 'a1b2c3d4'
PARAMS = [  # ordre de l'original : Vendor, Date Range, Category, Location
    {"id": P_VENDOR, "name": "Fournisseur", "slug": "fournisseur", "type": "string/=", "sectionId": "string", "isMultiSelect": False},
    {"id": P_DATE, "name": "Période", "slug": "periode", "type": "date/all-options", "sectionId": "date"},
    {"id": P_CAT, "name": "Catégorie", "slug": "categorie", "type": "string/=", "sectionId": "string"},
    {"id": P_LOC, "name": "Emplacement", "slug": "emplacement", "type": "string/=", "sectionId": "location"},
]
LOC_ORDERS = ["dimension", ["field", P_STATE, {"base-type": "type/Text", "source-field": O_USER}], {"stage-number": 0}]
LOC_NOM = ["dimension", ["field", "STATE", {"base-type": "type/Text"}], {"stage-number": 0}]


def source_table(card_id):
    st = api('GET', f'/card/{card_id}')['dataset_query'].get('stages', [{}])[0]
    return st.get('source-table'), st.get('source-card')


def exemple_initial(ids):
    """état de départ de la partie 1 : exemple traduit, 4 filtres vides"""
    d = api('GET', f'/dashboard/{EX}')
    tabs = {t['name']: t['id'] for t in d['tabs']}
    t1, t2, t3 = ids['tabs']
    dcs = []
    for c in d['dashcards']:
        if c['dashboard_tab_id'] == t3 and c.get('card_id') not in (2, 4, 28, 33) and c['id'] not in ids['titres_demo']:
            continue                                     # ancien contenu « Website Analysis » retiré
        vs = dict(c.get('visualization_settings') or {})
        if vs.get('text'):
            vs['text'] = TEXTES.get(vs['text'].strip(), vs['text']).replace('{{product_category}}', '{{categorie}}')
        maps = [m for m in c['parameter_mappings'] if m['parameter_id'] != P_GROUP]
        if c.get('card_id') in (2, 4, 28, 33):           # onglet Démographie : aussi Période et Catégorie (« apply across tabs »)
            cat = (["field", P_CATEGORY, {"base-type": "type/Text", "join-alias": "Products"}] if c['card_id'] == 4   # jointure explicite
                   else ["field", P_CATEGORY, {"base-type": "type/Text", "source-field": O_PRODUCT}])
            for pid, f in ((P_DATE, ["field", "CREATED_AT", {"base-type": "type/DateTime"}]), (P_CAT, cat)):
                if not any(m['parameter_id'] == pid for m in maps):
                    maps.append({"parameter_id": pid, "card_id": c['card_id'], "target": ["dimension", f, {"stage-number": 0}]})
        if c.get('card_id') and str(c['card_id']) in ids['loc_cartes'] and not any(m['parameter_id'] == P_LOC for m in maps):
            maps.append({"parameter_id": P_LOC, "card_id": c['card_id'], "target": ids['loc_cartes'][str(c['card_id'])]})
        dcs.append({k: c[k] for k in ('id', 'card_id', 'row', 'col', 'size_x', 'size_y', 'dashboard_tab_id', 'series')}
                   | {"visualization_settings": vs, "parameter_mappings": maps})
    api('PUT', f'/dashboard/{EX}', {"name": "Aperçu e-commerce", "description": "Vue d'ensemble des données d'exemple et de ventes fictives",
                                    "parameters": PARAMS, "dashcards": dcs,
                                    "tabs": [{"id": t1, "name": "Vue d'ensemble"}, {"id": t2, "name": "Performance du portefeuille"},
                                             {"id": t3, "name": "Démographie"}]})


def formidable_initial(ids):
    L = ids['disposition']
    api('PUT', f"/dashboard/{ids['dash']}", {"parameters": [], "archived": False, "width": "fixed",
        "dashcards": [{"id": -(i + 1), "card_id": c, "row": r, "col": co, "size_x": sx, "size_y": sy, "visualization_settings": {},
                       "parameter_mappings": [], "series": []} for i, (c, r, co, sx, sy) in enumerate(L)]})


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    exemple_initial(ids)
    formidable_initial(ids)
    for c in api('GET', '/card'):                        # rien n'est créé en vidéo ; par sécurité
        if c['id'] > ids['max_card']: api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

# ------------------------------------------------------------------ création (une fois)
exemples = [c for c in api('GET', '/collection') if c['name'] in ('Examples', 'Exemples')][0]['id']
api('PUT', f'/collection/{exemples}', {"name": "Exemples"})
for cid, nom in NOMS.items():
    api('PUT', f'/card/{cid}', {"name": nom})

# onglet 3 de l'exemple -> « Démographie » (titres de section + 4 cartes de l'original)
d = api('GET', f'/dashboard/{EX}')
t1, t2, t3 = [t['id'] for t in d['tabs']]
garde = []
for c in d['dashcards']:
    if c['dashboard_tab_id'] == t3: continue
    if c.get('card_id') in (2, 4, 28, 33): continue      # déplacées dans Démographie
    garde.append({k: c[k] for k in ('id', 'card_id', 'row', 'col', 'size_x', 'size_y', 'dashboard_tab_id', 'series',
                                    'visualization_settings', 'parameter_mappings')})
def titre(texte, row, i):
    return {"id": -i, "card_id": None, "row": row, "col": 0, "size_x": 24, "size_y": 1, "dashboard_tab_id": t3, "series": [],
            "parameter_mappings": [], "visualization_settings": {"virtual_card": {"name": None, "display": "heading",
            "visualization_settings": {}, "dataset_query": {}, "archived": False}, "text": texte, "dashcard.background": False}}
demo = [titre("Qui sont nos clients, et où sont-ils ?", 0, 1),
        {"id": -2, "card_id": 2, "row": 1, "col": 0, "size_x": 10, "size_y": 7, "dashboard_tab_id": t3, "series": [],
         "visualization_settings": {}, "parameter_mappings": []},
        {"id": -3, "card_id": 4, "row": 1, "col": 10, "size_x": 14, "size_y": 7, "dashboard_tab_id": t3, "series": [],
         "visualization_settings": {}, "parameter_mappings": []},
        titre("Analyse par âge", 8, 4),
        {"id": -5, "card_id": 28, "row": 9, "col": 0, "size_x": 10, "size_y": 7, "dashboard_tab_id": t3, "series": [],
         "visualization_settings": {}, "parameter_mappings": []},
        {"id": -6, "card_id": 33, "row": 9, "col": 10, "size_x": 14, "size_y": 7, "dashboard_tab_id": t3, "series": [],
         "visualization_settings": {}, "parameter_mappings": []}]
api('PUT', f'/dashboard/{EX}', {"dashcards": garde + demo, "tabs": [{"id": t['id'], "name": t['name']} for t in d['tabs']]})
d = api('GET', f'/dashboard/{EX}')
titres_demo = [c['id'] for c in d['dashcards'] if c['dashboard_tab_id'] == t3 and not c.get('card_id')]

# filtre « Emplacement » : cartes sur Orders (État du client par la clé étrangère User ID) ou sur un modèle avec STATE
loc = {}
for c in d['dashcards']:
    cid = c.get('card_id')
    if not cid or c['dashboard_tab_id'] == t2 and cid != 2: continue
    st, sc = source_table(cid)
    if st == ORDERS: loc[cid] = LOC_ORDERS
    elif sc and any(col.get('name') == 'STATE' for col in api('GET', f'/card/{sc}').get('result_metadata') or []): loc[cid] = LOC_NOM
ids = {"exemples": exemples, "tabs": [t1, t2, t3], "titres_demo": titres_demo, "loc_cartes": loc}

# « Tableau de bord formidable » (Delightful Dashboard) dans « Nos analyses »
CAT_IMPL = ["field", P_CATEGORY, {"source-field": O_PRODUCT}]
def carte(nom, display, query, vs=None):
    return api('POST', '/card', {"name": nom, "display": display, "visualization_settings": vs or {}, "collection_id": None,
                                 "dataset_query": {"database": 1, "type": "query", "query": dict({"source-table": ORDERS}, **query)}})['id']
c_anneau = carte("Nombre de commandes par catégorie", "pie", {"aggregation": [["count"]], "breakout": [CAT_IMPL]})
c_nombre = carte("Nombre de commandes", "scalar", {"aggregation": [["count"]]})
c_courbe = carte("Quantité commandée par mois", "line", {"aggregation": [["sum", ["field", O_QTY, None]]],
                 "breakout": [["field", O_CREATED, {"temporal-unit": "month"}]]},
                 {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["sum"], "series_settings": {"sum": {"color": "#88BF4D"}},
                  "graph.show_values": False})
c_table = carte("Commandes + Produits", "table", {
    "joins": [{"source-table": PRODUCTS, "alias": "Products", "strategy": "left-join",
               "condition": ["=", ["field", O_PRODUCT, None], ["field", P_ID, {"join-alias": "Products"}]],
               "fields": [["field", P_TITLE, {"join-alias": "Products"}], ["field", P_CATEGORY, {"join-alias": "Products"}]]}],
    "fields": [["field", f, None] for f in (O_ID, O_CREATED)] + [["field", O_QTY, None]] +
              [["field", f, None] for f in (10, 6, 5, 3)]})   # Subtotal, Tax, Total, Discount
dash = api('POST', '/dashboard', {"name": "Tableau de bord formidable", "collection_id": None})['id']
ids.update(dash=dash, cartes=[c_anneau, c_nombre, c_courbe, c_table],
           disposition=[(c_anneau, 0, 0, 9, 6), (c_nombre, 6, 0, 9, 2), (c_courbe, 0, 9, 15, 8), (c_table, 8, 0, 24, 8)],
           max_card=max(c['id'] for c in api('GET', '/card')))
json.dump(ids, open(ids_path, 'w'), indent=1)
exemple_initial(ids)
formidable_initial(ids)
print('ok', json.dumps(ids))
