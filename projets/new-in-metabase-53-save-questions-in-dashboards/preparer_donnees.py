#!/usr/bin/env python3
"""Données propres à CETTE vidéo (036, « New in Metabase 53: Save questions in dashboards ») :
l'arborescence de collections de l'original (Ingénierie, Marketing, Produit, Ventes… traduits, textes.json),
ses tableaux de bord (« Tableau de bord des ventes du T3 » vide, « Un aperçu des chatons »…), les questions de la
collection « Expérience chatons » et la question « Orders, Nombre de lignes, groupé par Created At: Mois » de 2024-T3.
  python3 preparer_donnees.py            # création (une fois) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : vide les tableaux de bord de la démo, supprime les
                                         # questions créées par la prise précédente, remet les questions d'exemple
                                         # (« Examples ») dans leur collection (annule « Déplacer les questions… »)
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

ORDERS, O_CREATED = 2, 13
PEOPLE, P_CREATED, P_CITY, P_STATE, P_SOURCE, P_LAT, P_LON = 1, 50, 53, 1, 30, 52, 58
ids_path = os.path.join(HERE, 'ids.json')
TXT = json.load(open(os.path.join(HERE, 'textes.json')))

def q(src, agg=None, brk=None, flt=None):
    d = {"source-table": src}
    if agg: d["aggregation"] = agg
    if brk: d["breakout"] = brk
    if flt: d["filter"] = flt
    return {"database": 1, "type": "query", "query": d}

def mois(f): return ["field", f, {"temporal-unit": "month"}]

def questions_chatons():
    n = TXT['questions_chatons']
    return [
        (n[0], "map", q(PEOPLE), {"map.type": "pin", "map.latitude_column": "LATITUDE", "map.longitude_column": "LONGITUDE"}),
        (n[1], "line", q(PEOPLE, [["cum-count"]], [mois(P_CREATED)]), {}),
        (n[2], "table", q(PEOPLE, None, None, ["time-interval", ["field", P_CREATED, None], -30, "day"]), {}),
        (n[3], "line", q(PEOPLE, [["count"]], [mois(P_CREATED)]), {}),
        (n[4], "table", q(PEOPLE, [["count"]], [["field", P_CITY, None]]), {}),
        (n[5], "row", q(PEOPLE, [["count"]], [["field", P_SOURCE, None]]), {}),
        (n[6], "map", q(PEOPLE, [["count"]], [["field", P_STATE, None]]), {"map.type": "region", "map.region": "us_states"}),
        (n[7], "scalar", q(PEOPLE, [["count"]]), {}),
    ]

# question « Orders, Count, Grouped by Created At: Month » de l'original : nom automatique de la 0.65 FR
Q_COMMANDES = {"display": "line", "dataset_query": q(ORDERS, [["count"]], [mois(O_CREATED)]), "visualization_settings": {}}

# --- contenu d'exemple traduit (mêmes traductions que les vidéos 001 / 002 / 014 : projets/metabase-concepts) ---
EX = 1   # tableau de bord d'exemple « E-commerce Insights »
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
        'Ci-dessous, la répartition des produits et leurs performances, filtrées sur {{categorie_de_produit}}',
    'Customer Satisfaction': 'Satisfaction client',
    'Super important customer ratings for our products': 'Les notes de nos clients, essentielles pour nos produits',
    'Website Analysis': 'Analyse du site web',
    'Take a look into our customer funnel and website performance': 'Le tunnel client et les performances du site web',
    'Appendix': 'Annexe',
}
ONGLETS = {'Overview': "Vue d'ensemble", 'Portfolio Performance': 'Performance du portefeuille', 'Website Analysis': 'Analyse du site web'}
FILTRES = {'Date Range': ('Période', 'periode'), 'Date Grouping': ('Regroupement par date', 'regroupement_par_date'),
           'Product Category': ('Catégorie de produit', 'categorie_de_produit'), 'Vendor': ('Fournisseur', 'fournisseur')}

def exemple_traduit(examples):
    """idempotent : collection, questions, tableau de bord d'exemple (nom, onglets, textes, filtres) en français"""
    api('PUT', f'/collection/{examples}', {"name": "Exemples", "description": "Quelques exemples pour démarrer"})
    for cid, nom in NOMS.items(): api('PUT', f'/card/{cid}', {"name": nom})
    d = api('GET', f'/dashboard/{EX}')
    params = []
    for p in d['parameters']:
        p = dict(p)
        if p['name'] in FILTRES: p['name'], p['slug'] = FILTRES[p['name']]
        params.append(p)
    dcs = []
    for c in d['dashcards']:
        vs = dict(c.get('visualization_settings') or {})
        t = vs.get('text')
        if t:
            vs['text'] = TEXTES.get(t.strip(), t).replace('{{product_category}}', '{{categorie_de_produit}}')
            if 'Metabase Learn' in t: vs['text'] = "Plus de guides et de tutoriels sur Metabase, l'analyse et la modélisation des données : [Metabase Learn](https://www.metabase.com/learn/)\n\n"
        dcs.append({k: c[k] for k in ('id', 'card_id', 'row', 'col', 'size_x', 'size_y', 'dashboard_tab_id', 'parameter_mappings', 'series')}
                   | {"visualization_settings": vs})
    api('PUT', f'/dashboard/{EX}', {"name": "Aperçu e-commerce", "description": "Vue d'ensemble des données d'exemple et de ventes fictives",
                                    "parameters": params, "dashcards": dcs,
                                    "tabs": [{"id": t['id'], "name": ONGLETS.get(t['name'], t['name'])} for t in d['tabs']]})

def traduire_series():
    """légende et infobulle de « Chiffre d'affaires et commandes dans le temps » en français (reprise de la vidéo 014) ; idempotent"""
    vs = api('GET', '/card/12')['visualization_settings']
    vs['series_settings']['sum']['title'] = "Chiffre d'affaires"
    vs['series_settings']['sum_2']['title'] = 'Commandes'
    vs.setdefault('column_settings', {}).update({'["name","sum_3"]': {"column_title": "Somme des remises"},
                                                 '["name","count"]': {"column_title": "Nombre de commandes"}})
    q = api('GET', '/card/12')['dataset_query']
    for ag in q['stages'][0]['aggregation']:
        if ag[0] == 'sum' and ag[2][2] == 3: ag[1]['display-name'] = 'Somme des remises'
        if ag[0] == 'count': ag[1]['display-name'] = 'Nombre de commandes'
    api('PUT', '/card/12', {"visualization_settings": vs, "dataset_query": q})

def reset(ids):
    # tableaux de bord de la démo : T3 et « Indicateurs de l'entreprise » vides ; « Tableau de bord du chiffre d'affaires »
    # avec la question des commandes par mois (l'original la montre déjà sur ce tableau de bord, à 32,6 s)
    for k in ('ventes_t3', 'revenus', 'entreprise'):
        api('PUT', f"/dashboard/{ids['dash'][k]}", {"dashcards": [], "parameters": [], "archived": False})
    gardees = set(ids['chatons']) | {ids['q_commandes']}
    exemples = set(ids['exemples'])
    for c in api('GET', '/card'):
        if c['id'] in exemples:
            if c.get('dashboard_id') is not None or c['collection_id'] != ids['examples']:
                api('PUT', f"/card/{c['id']}", {"dashboard_id": None, "collection_id": ids['examples']})
        elif c['id'] not in gardees:
            api('DELETE', f"/card/{c['id']}")
    api('PUT', f"/card/{ids['q_commandes']}", dict(Q_COMMANDES, name=TXT['q_commandes'], collection_id=ids['coll']['t3'], dashboard_id=None))
    api('PUT', f"/dashboard/{ids['dash']['revenus']}", {"dashcards": [{"id": -1, "card_id": ids['q_commandes'], "row": 0, "col": 0,
        "size_x": 12, "size_y": 6, "series": [], "parameter_mappings": [], "visualization_settings": {}}]})
    api('PUT', '/card/1', {"description": "Commandes d'exemple jointes aux produits"})   # modèle « Commandes + Personnes »

if '--reset' in sys.argv:
    ids = json.load(open(ids_path)); exemple_traduit(ids['examples']); traduire_series(); reset(ids); print('reset ok'); sys.exit()

ids = {"coll": {}, "dash": {}, "chatons": []}
for k, (nom, parent) in TXT['collections'].items():      # ordre de textes.json : parents d'abord
    ids['coll'][k] = api('POST', '/collection', {"name": nom, "parent_id": ids['coll'][parent] if parent else None})['id']
for k, (nom, coll, desc) in TXT['dashboards'].items():
    ids['dash'][k] = api('POST', '/dashboard', {"name": nom, "description": desc or None,
                                                "collection_id": ids['coll'][coll] if coll else None})['id']
for nom, disp, dq, vs in questions_chatons():
    ids['chatons'].append(api('POST', '/card', {"name": nom, "display": disp, "dataset_query": dq, "visualization_settings": vs,
                                                "collection_id": ids['coll']['chatons']})['id'])
# le nom automatique de la question (titre de l'original « Orders, Count, Grouped by Created At: Month ») : celui que la
# 0.65 FR proposerait ; lu dans la fenêtre d'enregistrement pendant l'exploration (--explore) puis reporté dans textes.json
ids['q_commandes'] = api('POST', '/card', dict(Q_COMMANDES, name=TXT['q_commandes'],
                                                collection_id=ids['coll']['t3']))['id']
examples = [c for c in api('GET', '/collection') if c.get('name') in ('Examples', 'Exemples')][0]['id']
ids['examples'] = examples
ids['exemples'] = [c['id'] for c in api('GET', '/card') if c['collection_id'] == examples]
json.dump(ids, open(ids_path, 'w'), ensure_ascii=False, indent=1)
reset(ids)
print('ok', ids)
