#!/usr/bin/env python3
"""Données propres à « How to create a dashboard » (012).

L'original part du tableau de bord d'exemple « E-commerce insights » (onglets Overview / Portfolio performance /
Demographics, filtres Vendor / Date Range / Category / Location, carte lien « Dashboard collection » en bas de l'onglet
Demographics), puis ouvre la collection « Dashboard collection » (9 questions, 3 tableaux de bord) où il crée le sien.
Metabase 0.65 installe un contenu d'exemple voisin (onglets Overview / Portfolio Performance / Website Analysis) : on le
TRADUIT et on remplace le 3e onglet par l'onglet « Données démographiques » de l'original ; on recrée la collection.

  python3 preparer_donnees.py            # création (une fois, sur un Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime ce qui a été créé depuis, remet l'exemple à zéro
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE) ; MB_BASE pour une autre instance (ports 3001…).
"""
import json, os, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:400]}')


ids_path = os.environ.get('MB_IDS', os.path.join(HERE, 'ids.json'))
DB = 1
ACCOUNTS, ORDERS, PEOPLE, PRODUCTS = 6, 2, 1, 3
F = dict(acc_plan=43, acc_created=31, acc_active=42, ord_created=13, ord_total=5, ord_qty=2, ord_product=14,
         prod_category=18)
EX = 1          # tableau de bord d'exemple
COLL_EX = 2     # collection « Examples »

# --- noms traduits des questions d'exemple (repris de projets/metabase-concepts) ---
NOMS = {
    37: "Tendance Aerodynamic Copper Knife", 25: "Tous les abonnements en tableau", 22: "Note moyenne des produits",
    21: "Produits les plus vendus", 6: "Tunnel de commande", 31: "Tunnel de commande - modifié",
    3: "Satisfaction client par catégorie", 5: "Réponses à l'enquête client", 34: "Remises accordées par trimestre",
    29: "Tendance Enormous Wool Car", 26: "Tendance Heavy-Duty Silk Chair", 23: "Abonnement le plus récent",
    19: "Nombre de commandes", 16: "Nombre d'abonnements", 38: "Répartition de la valeur des commandes par catégorie",
    1: "Commandes + Personnes", 10: "Commandes par source et par trimestre", 24: "Commandes par catégorie de produit",
    36: "Commandes par source et par tranche d'âge", 35: "Commandes par source et par âge", 32: "Personnes avec âge",
    7: "Répartition des produits", 18: "Commandes par catégorie et par âge", 4: "Commandes par catégorie et par tranche d'âge",
    27: "Quantité vendue par trimestre", 9: "Chiffre d'affaires", 12: "Chiffre d'affaires et commandes dans le temps",
    13: "Chiffre d'affaires par catégorie de produit", 2: "Chiffre d'affaires par État",
    17: "Objectif de chiffre d'affaires du trimestre", 28: "Chiffre d'affaires par tranche d'âge",
    33: "Chiffre d'affaires par âge", 15: "Chiffre d'affaires par trimestre", 14: "Sièges des abonnements dans le temps",
    8: "Montant des commandes et remise accordée", 20: "Total des commandes par catégorie de produit",
    39: "Total des commandes ce trimestre", 30: "Clients uniques par mois", 11: "Parcours des utilisateurs",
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
ONGLETS = {1: "Vue d'ensemble", 2: 'Performance du portefeuille', 3: 'Données démographiques'}
COLLECTION = "Collection de tableaux de bord"


def mbql(table, **kw):
    return {"database": DB, "type": "query", "query": dict({"source-table": table}, **kw)}


def card(name, query, display='table', vs=None, coll=None, desc=None):
    b = {"name": name, "dataset_query": query, "display": display, "visualization_settings": vs or {},
         "collection_id": coll, "type": "question"}
    if desc: b["description"] = desc
    return api('POST', '/card', b)['id']


def virtuel(display, **vs):
    return dict({"virtual_card": {"archived": False, "dataset_query": {}, "display": display, "name": None,
                                  "visualization_settings": {}}}, **vs)


AGE = ["field", "Age", {"base-type": "type/BigInteger"}]
STATE = ["field", "STATE", {"base-type": "type/Text"}]


def etat_initial_exemple(ids):
    """tableau de bord d'exemple traduit, 3e onglet = « Données démographiques » de l'original, filtres vides"""
    d = api('GET', f'/dashboard/{EX}')
    P = {p['name']: p for p in d['parameters']}
    pid = {n: (P.get(n) or {}).get('id') for n in ('Vendor', 'Date Range', 'Product Category')}
    pid = {k: v or {'Vendor': '1ebab259', 'Date Range': '81cd957', 'Product Category': '9d9cddd4'}[k] for k, v in pid.items()}
    params = [
        {"id": pid['Vendor'], "name": "Fournisseur", "slug": "fournisseur", "type": "string/=", "sectionId": "string"},
        {"id": pid['Date Range'], "name": "Période", "slug": "periode", "type": "date/all-options", "sectionId": "date"},
        {"id": pid['Product Category'], "name": "Catégorie", "slug": "categorie", "type": "string/=", "sectionId": "string"},
        {"id": "lieu0012", "name": "Lieu", "slug": "lieu", "type": "string/=", "sectionId": "location"},
    ]
    garde = {pid['Vendor'], pid['Date Range'], pid['Product Category']}
    dcs = []
    for c in ids['ex_dashcards']:            # onglets 1 et 2 d'origine (traduits)
        c = json.loads(json.dumps(c))
        vs = c['visualization_settings']
        t = vs.get('text')
        if t: vs['text'] = TEXTES.get(t.strip(), t).replace('{{product_category}}', '{{categorie}}')
        c['parameter_mappings'] = [m for m in c.get('parameter_mappings', []) if m['parameter_id'] in garde]
        dcs.append(c)
    # onglet 3 « Données démographiques » (disposition de l'original, mesurée à 30 s)
    T3 = 3
    def m(cid):  # filtre Lieu (et Période) reliés aux cartes construites sur le modèle « Commandes + Personnes »
        return [{"card_id": cid, "parameter_id": "lieu0012", "target": ["dimension", STATE, {"stage-number": 0}]}]
    L = [
        (None, 0, 0, 24, 1, virtuel('heading', text="Qui sont nos clients, et où sont-ils ?", **{"dashcard.background": False}), []),
        (2, 1, 0, 9, 6, {"card.title": "Chiffre d'affaires par État"}, m(2)),
        (ids['acheteurs'], 1, 9, 15, 6, {}, m(ids['acheteurs'])),
        (None, 7, 0, 24, 1, virtuel('heading', text="Analyses par âge", **{"dashcard.background": False}), []),
        (28, 8, 0, 9, 6, {}, m(28)),
        (33, 8, 9, 15, 6, {"graph.y_axis.title_text": "Chiffre d'affaires total"}, m(33)),
        (None, 14, 0, 24, 1, virtuel('link', link={"entity": {"model": "collection", "id": ids['coll'], "name": COLLECTION}}), []),
    ]
    for i, (cid, r, co, sx, sy, vs, pm) in enumerate(L):
        dcs.append({"id": -(i + 1), "card_id": cid, "row": r, "col": co, "size_x": sx, "size_y": sy, "dashboard_tab_id": T3,
                    "visualization_settings": vs, "parameter_mappings": pm, "series": []})
    tabs = [{"id": t, "name": n} for t, n in ONGLETS.items()]
    api('PUT', f'/dashboard/{EX}', {"name": "Analyses e-commerce", "description": "Vue d'ensemble des données d'exemple et de ventes fictives",
                                    "parameters": params, "dashcards": dcs, "tabs": tabs, "width": "fixed"})


# ------------------------------------------------------------------ --reset
if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card'):
        if c['id'] > ids['max_card']: api('DELETE', f"/card/{c['id']}")
    for d in api('GET', '/dashboard'):
        if d['id'] not in ids['dashboards']: api('DELETE', f"/dashboard/{d['id']}")
    etat_initial_exemple(ids)
    print('reset ok'); sys.exit()

# ------------------------------------------------------------------ création (une fois)
api('PUT', f'/collection/{COLL_EX}', {"name": "E-commerce", "description": "Quelques exemples pour démarrer"})
for cid, nom in NOMS.items():
    api('PUT', f'/card/{cid}', {"name": nom})
vs12 = api('GET', '/card/12')['visualization_settings']        # légende du graphique combiné de l'exemple
vs12['series_settings']['sum']['title'] = "Chiffre d'affaires"; vs12['series_settings']['sum_2']['title'] = 'Commandes'
api('PUT', '/card/12', {"visualization_settings": vs12})
ex = api('GET', f'/dashboard/{EX}')
ex_dcs = [{k: c.get(k) for k in ('id', 'card_id', 'row', 'col', 'size_x', 'size_y', 'dashboard_tab_id', 'parameter_mappings', 'series')}
          | {"visualization_settings": c.get('visualization_settings') or {}}
          for c in ex['dashcards'] if c['dashboard_tab_id'] in (1, 2)]

coll = api('POST', '/collection', {"name": COLLECTION, "parent_id": None})['id']
ids = {"coll": coll, "ex_dashcards": ex_dcs}

# « Acheteurs par tranche d'âge » (Buyers by age group) : clients distincts par tranche d'âge, barres violettes
ids['acheteurs'] = card("Acheteurs par tranche d'âge", {"database": DB, "type": "query", "query": {
    "source-table": "card__1",
    "aggregation": [["distinct", ["field", "USER_ID", {"base-type": "type/Integer"}]]],
    "breakout": [["field", "Age", {"base-type": "type/BigInteger", "binning": {"strategy": "num-bins", "num-bins": 10}}]],
    "filter": ["between", AGE, 20, 70]}}, 'bar',
    {"graph.dimensions": ["Age"], "graph.metrics": ["count"], "graph.y_axis.title_text": "Acheteurs",
     "series_settings": {"count": {"color": "#A989C5"}}}, coll=COLL_EX)

# --- les 9 questions de la collection (sources : Accounts, Orders, People) ---
CA = lambda u: ["field", F['ord_created'], {"temporal-unit": u}]
Q = {}
Q['actifs'] = card("Comptes actifs et inactifs", mbql(ACCOUNTS, aggregation=[["count"]], breakout=[["field", F['acc_active'], None]]),
                   'pie', {"pie.show_legend": True}, coll=coll)
Q['cumul'] = card("Nombre cumulé de comptes", mbql(ACCOUNTS, aggregation=[["cum-count"]],
                  breakout=[["field", F['acc_created'], {"temporal-unit": "quarter"}]]), 'line',
                  {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["count"],
                   # 0.65.6.1 : « Cumulative count » traduit « Nombre cumul\u0000e9 » (caractère nul) -> titre de colonne forcé
                   "column_settings": {'["name","count"]': {"column_title": "Nombre cumulé"}},
                   "graph.y_axis.title_text": "Nombre cumulé"}, coll=coll)   # (le titre d'axe garde sinon le caractère nul : PDF vide)
Q['clients'] = card("Clients", mbql(PEOPLE, aggregation=[["count"]]), 'scalar', coll=coll)
Q['nb_comptes'] = card("Nombre de comptes", mbql(ACCOUNTS, aggregation=[["count"]]), 'scalar', coll=coll)
Q['par_mois'] = card("Commandes par mois", mbql(ORDERS, aggregation=[["sum", ["field", F['ord_total'], None]]], breakout=[CA("month")]),
                     'line', {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["sum"],
                              "series_settings": {"sum": {"color": "#88BF4D"}}}, coll=coll)
Q['commandes'] = card("Commandes", mbql(ORDERS, aggregation=[["count"]]), 'scalar', coll=coll)
Q['offre'] = card("Offre", mbql(ACCOUNTS, aggregation=[["count"]], breakout=[["field", F['acc_plan'], None]]), 'pie',
                  {"pie.show_total": True, "pie.percent_visibility": "legend", "version": 2}, coll=coll)
Q['ca_cmd'] = card("Chiffre d'affaires et commandes dans le temps",
                   mbql(ORDERS, aggregation=[["sum", ["field", F['ord_total'], None]], ["sum", ["field", F['ord_qty'], None]]],
                        breakout=[CA("month")], filter=["time-interval", ["field", F['ord_created'], None], -12, "month"]), 'combo',
                   {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["sum", "sum_2"],
                    "series_settings": {"sum": {"display": "bar", "color": "#7172AD", "axis": "left"},
                                        "sum_2": {"display": "line", "color": "#88BF4D", "axis": "right"}},
                    "graph.x_axis.title_text": "Date des commandes", "graph.y_axis.title_text": "Chiffre d'affaires"}, coll=coll)
Q['total_cat'] = card("Somme du total par catégorie", mbql(ORDERS, aggregation=[["sum", ["field", F['ord_total'], None]]],
                      breakout=[["field", F['prod_category'], {"source-field": F['ord_product']}]]), 'bar',
                      {"graph.dimensions": ["CATEGORY"], "graph.metrics": ["sum"],
                       "series_settings": {"sum": {"color": "#88BF4D"}}}, coll=coll)
ids['questions'] = Q

# --- 3 tableaux de bord déjà présents dans la collection ---
def dash(nom, desc, cartes, pos=None):
    d = api('POST', '/dashboard', {"name": nom, "description": desc, "collection_id": coll})['id']
    b = {"width": "fixed", "dashcards": [{"id": -(i + 1), "card_id": c, "row": r, "col": co, "size_x": sx, "size_y": sy,
                                          "visualization_settings": {}, "parameter_mappings": [], "series": []}
                                         for i, (c, r, co, sx, sy) in enumerate(cartes)]}
    if pos: b["collection_position"] = pos
    api('PUT', f'/dashboard/{d}', b)
    return d
ids['vue'] = dash("Vue d'ensemble de l'entreprise", "Un tableau de bord",
                  [(Q['nb_comptes'], 0, 0, 6, 3), (Q['clients'], 0, 6, 6, 3), (Q['par_mois'], 0, 12, 12, 6),
                   (Q['offre'], 3, 0, 12, 6), (Q['total_cat'], 6, 12, 12, 6), (Q['cumul'], 9, 0, 12, 5)], pos=1)
ids['nouvel'] = dash("un nouvel exemple", None, [(Q['commandes'], 0, 0, 6, 3), (Q['actifs'], 0, 6, 12, 6)])
ids['exemple'] = dash("Exemple de tableau de bord", None, [(Q['ca_cmd'], 0, 0, 24, 8), (Q['cumul'], 8, 0, 12, 6)])

ids['dashboards'] = [d['id'] for d in api('GET', '/dashboard')]
ids['max_card'] = max(c['id'] for c in api('GET', '/card'))
json.dump(ids, open(ids_path, 'w'), indent=1, ensure_ascii=False)
etat_initial_exemple(ids)
api('POST', '/search/force-reindex', {})
print('ok', json.dumps({k: v for k, v in ids.items() if k != 'ex_dashcards'}, ensure_ascii=False))
