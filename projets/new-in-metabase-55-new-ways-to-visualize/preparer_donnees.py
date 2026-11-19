#!/usr/bin/env python3
"""Données propres à CETTE vidéo (028 « New in Metabase 55: New ways to visualize ») : les 3 tableaux de bord de
l'original et leurs questions, noms traduits.
  python3 preparer_donnees.py            # création (une fois) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : remet les 3 tableaux de bord dans leur état de départ,
                                         # supprime les cartes / questions créées par la prise précédente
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

# champs de la base d'exemple (GET /api/table/<id>/query_metadata)
PEOPLE, ORDERS, PRODUCTS = 1, 2, 3
P_CREATED, O_TOTAL, O_CREATED, PR_CATEGORY, PR_RATING, PR_CREATED = 50, 5, 13, 18, 16, 63
ids_path = os.path.join(HERE, 'ids.json')
V2 = {"version": 2}

def mbql(table, agg, breakout, tri=None):
    q = {"source-table": table, "aggregation": agg, "breakout": breakout}
    if tri: q["order-by"] = tri
    return {"database": 1, "type": "query", "query": q}

def sql(texte):
    return {"database": 1, "type": "native", "native": {"query": texte, "template-tags": {}}}

CARTES = {
    # démo 1 : barres empilées, nombre de produits par mois et catégorie (+ note moyenne, non affichée)
    "produits": {"name": "Produits par catégorie et par mois", "display": "bar",
                 "dataset_query": mbql(PRODUCTS, [["count"], ["avg", ["field", PR_RATING, None]]],
                                       # Category d'abord, comme le panneau « Manage data » de l'original (et légende alphabétique)
                                       [["field", PR_CATEGORY, None], ["field", PR_CREATED, {"temporal-unit": "month"}]]),
                 "visualization_settings": {**V2, "stackable.stack_type": "stacked", "graph.dimensions": ["CREATED_AT", "CATEGORY"],
                                            "graph.metrics": ["count"]}},
    # démo 2
    "commandes": {"name": "Total des commandes", "display": "line",
                  "dataset_query": mbql(ORDERS, [["sum", ["field", O_TOTAL, None]]], [["field", O_CREATED, {"temporal-unit": "month"}]]),
                  "visualization_settings": {**V2, "graph.dimensions": ["CREATED_AT"], "graph.metrics": ["sum"]}},
    "utilisateurs": {"name": "Nombre d'utilisateurs", "display": "line",
                     "dataset_query": mbql(PEOPLE, [["count"]], [["field", P_CREATED, {"temporal-unit": "month"}]]),
                     "visualization_settings": {**V2, "graph.dimensions": ["CREATED_AT"], "graph.metrics": ["count"]}},
    # démo 3 : quatre chiffres clés (valeurs de l'original)
    "leads": {"name": "Leads", "display": "scalar", "dataset_query": sql('SELECT 37169 AS "Leads"'), "visualization_settings": V2},
    "prospects": {"name": "Prospects", "display": "scalar", "dataset_query": sql('SELECT 18760 AS "Prospects"'), "visualization_settings": V2},
    "opportunites": {"name": "Opportunités", "display": "scalar", "dataset_query": sql('SELECT 2500 AS "Opportunités"'), "visualization_settings": V2},
    "clients": {"name": "Clients", "display": "scalar", "dataset_query": sql('SELECT 642 AS "Clients"'), "visualization_settings": V2},
}
# tableaux de bord : (nom, [(carte, col, row, size_x, size_y)])
TDB = {
    "d1": ("Tableau de bord ravissant", [("produits", 0, 0, 12, 6)]),
    "d2": ("Tableau de bord magnifique", [("commandes", 0, 0, 12, 6), ("utilisateurs", 12, 0, 12, 6)]),
    "d3": ("Tableau de bord élégant", [("leads", 0, 0, 6, 3), ("prospects", 6, 0, 6, 3), ("opportunites", 12, 0, 6, 3),
                                       ("clients", 18, 0, 6, 3)]),
}

# questions d'exemple de Metabase (collection « Examples ») : elles apparaissent dans la liste « Ajouter des données » du
# Visualizer (comme dans l'original, en anglais) ; noms traduits pour la version française
EXEMPLES = {
    "Aerodynamic Copper Knife trend": "Tendance de l'Aerodynamic Copper Knife",
    "All subscriptions in table view": "Tous les abonnements en tableau",
    "Average product rating": "Note moyenne des produits",
    "Best selling products": "Produits les plus vendus",
    "Checkout funnel": "Entonnoir de paiement",
    "Checkout funnel - Modified": "Entonnoir de paiement - modifié",
    "Customer satisfaction per category": "Satisfaction client par catégorie",
    "Customer survey responses": "Réponses à l'enquête client",
    "Discounts given per quarter": "Remises accordées par trimestre",
    "Enormous Wool Car trend": "Tendance de l'Enormous Wool Car",
    "Heavy-Duty Silk Chair trend": "Tendance de la Heavy-Duty Silk Chair",
    "Most recent subscription": "Abonnement le plus récent",
    "Number of Orders": "Nombre de commandes",
    "Number of subscriptions": "Nombre d'abonnements",
    "Order value distribution by category": "Répartition de la valeur des commandes par catégorie",
    "Orders + People": "Commandes + Personnes",
    "Orders according to sources per quarter": "Commandes par source et par trimestre",
    "Orders by product category": "Commandes par catégorie de produit",
    "Orders by source per age group": "Commandes par source et tranche d'âge",
    "Orders by source per individual age": "Commandes par source et par âge",
    "People with age": "Personnes avec leur âge",
    "Product breakdown": "Répartition des produits",
    "Product category orders per age": "Commandes par catégorie de produit et par âge",
    "Product category orders per age group": "Commandes par catégorie de produit et tranche d'âge",
    "Quantity sold per quarter": "Quantité vendue par trimestre",
    "Revenue": "Chiffre d'affaires",
    "Revenue and orders over time": "Chiffre d'affaires et commandes dans le temps",
    "Revenue by product category": "Chiffre d'affaires par catégorie de produit",
    "Revenue by state": "Chiffre d'affaires par État",
    "Revenue goal for this quarter": "Objectif de chiffre d'affaires du trimestre",
    "Revenue per age group": "Chiffre d'affaires par tranche d'âge",
    "Revenue per individual age": "Chiffre d'affaires par âge",
    "Revenue per quarter": "Chiffre d'affaires par trimestre",
    "Subscription seats over time": "Licences d'abonnement dans le temps",
    "Total order amount vs. discount given": "Montant des commandes et remise accordée",
    "Total orders by product category": "Total des commandes par catégorie de produit",
    "Total orders this quarter": "Total des commandes du trimestre",
    "Unique customers per month": "Clients uniques par mois",
    "User flow diagram": "Diagramme des parcours utilisateurs",
}

def traduire_exemples():
    for c in api('GET', '/card'):
        if c['name'] in EXEMPLES:
            api('PUT', f"/card/{c['id']}", {"name": EXEMPLES[c['name']]})

def remettre(ids):
    for k, (nom, cartes) in TDB.items():
        d = api('GET', f"/dashboard/{ids[k]}")
        tab = d['tabs'][0]['id'] if d.get('tabs') else None
        dcs = [{"id": -(i + 1), "card_id": ids[c], "col": col, "row": row, "size_x": sx, "size_y": sy, "series": [],
                "visualization_settings": {}, "parameter_mappings": [], **({"dashboard_tab_id": tab} if tab else {})}
               for i, (c, col, row, sx, sy) in enumerate(cartes)]
        api('PUT', f"/dashboard/{ids[k]}", {"name": nom, "dashcards": dcs, "parameters": [], "width": "fixed", "archived": False})
    # questions créées par une prise précédente (le Visualizer n'en crée pas d'ordinaire, mais par sécurité)
    gardes = {ids[c] for c in CARTES}
    for c in api('GET', '/card'):
        if c['id'] not in gardes and c.get('created_at', '') > ids.get('cree', ''):
            api('DELETE', f"/card/{c['id']}")

if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c, spec in CARTES.items():   # les réglages peuvent avoir été modifiés pendant une prise
        api('PUT', f"/card/{ids[c]}", spec)
    remettre(ids)
    print('reset ok'); sys.exit()

ids = {}
for c, spec in CARTES.items():
    ids[c] = api('POST', '/card', {**spec, "collection_id": None})['id']
for k, (nom, _) in TDB.items():
    d = api('POST', '/dashboard', {"name": nom, "collection_id": None})
    ids[k] = d['id']
ids['cree'] = max(api('GET', f"/card/{ids[c]}")['created_at'] for c in CARTES)
traduire_exemples()
json.dump(ids, open(ids_path, 'w'))
remettre(ids)
try: api('POST', '/search/force-reindex', {})
except Exception as e: print('reindex', e)
print('ok', open(ids_path).read())
