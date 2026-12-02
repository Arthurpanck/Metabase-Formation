#!/usr/bin/env python3
"""Données de la vidéo « Enregistrer une question dans un tableau de bord » (refonte 2026-12, script original FR) :
- contenu d'exemple traduit (collection « Exemples », 39 questions, tableau de bord « Aperçu e-commerce ») : la collection
  encombrée du début, rangée à la fin par « Déplacer les questions dans leurs tableaux de bord » ;
- collections « Marketing », « Produit », « Ventes » ; dans « Ventes », le tableau de bord « Suivi des ventes » avec une
  carte « Chiffre d'affaires » (question rangée dans « Ventes »), où la démo enregistre « Commandes par mois ».
  python3 preparer_donnees.py            # création (une fois) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions créées par la prise précédente,
                                         # remet « Suivi des ventes » à une carte et les questions d'exemple dans « Exemples »
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE). IDs de champs = base d'exemple Metabase 0.65.8.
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

ORDERS, O_TOTAL, O_CREATED = 2, 5, 13
ids_path = os.path.join(HERE, 'ids.json')
def q(src, agg=None, brk=None):
    d = {"source-table": src}
    if agg: d["aggregation"] = agg
    if brk: d["breakout"] = brk
    return {"database": 1, "type": "query", "query": d}
Q_CA = {"name": "Chiffre d'affaires", "display": "scalar", "dataset_query": q(ORDERS, [["sum", ["field", O_TOTAL, None]]]),
        "visualization_settings": {"scalar.decimals": 0, "scalar.suffix": " €"}}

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

def renommer_admin():
    """« Créé par … » / « Collection personnelle de … » : pas de « Metabot Demo » à l'écran (PIÈGES v66)"""
    moi = api('GET', '/user/current')
    api('PUT', f"/user/{moi['id']}", {'first_name': 'Camille', 'last_name': 'Martin'})

def reset(ids):
    exemples = set(ids['exemples'])
    for c in api('GET', '/card'):
        if c['id'] in exemples:
            if c.get('dashboard_id') is not None or c['collection_id'] != ids['examples']:
                api('PUT', f"/card/{c['id']}", {"dashboard_id": None, "collection_id": ids['examples']})
        elif c['id'] != ids['q_ca']:
            api('DELETE', f"/card/{c['id']}")
    api('PUT', f"/card/{ids['q_ca']}", dict(Q_CA, collection_id=ids['coll']['ventes'], dashboard_id=None))
    api('PUT', f"/dashboard/{ids['dash']}", {"archived": False, "parameters": [], "dashcards": [
        {"id": -1, "card_id": ids['q_ca'], "row": 0, "col": 0, "size_x": 6, "size_y": 4, "series": [],
         "parameter_mappings": [], "visualization_settings": {}}]})
    api('PUT', '/card/1', {"description": "Commandes d'exemple jointes aux produits"})   # modèle « Commandes + Personnes »
    n = len(api('GET', f"/collection/{ids['examples']}/dashboard-question-candidates")['data'])
    print('questions à déplacer dans Exemples :', n)

if '--reset' in sys.argv:
    ids = json.load(open(ids_path)); renommer_admin(); exemple_traduit(ids['examples']); traduire_series(); reset(ids)
    print('reset ok'); sys.exit()

ids = {"coll": {}}
for k, nom in (('marketing', 'Marketing'), ('produit', 'Produit'), ('ventes', 'Ventes')):
    ids['coll'][k] = api('POST', '/collection', {"name": nom, "parent_id": None})['id']
ids['dash'] = api('POST', '/dashboard', {"name": "Suivi des ventes", "collection_id": ids['coll']['ventes']})['id']
ids['q_ca'] = api('POST', '/card', dict(Q_CA, collection_id=ids['coll']['ventes']))['id']
examples = [c for c in api('GET', '/collection') if c.get('name') in ('Examples', 'Exemples')][0]['id']
ids['examples'] = examples
ids['exemples'] = [c['id'] for c in api('GET', '/card') if c['collection_id'] == examples]
json.dump(ids, open(ids_path, 'w'), ensure_ascii=False, indent=1)
renommer_admin(); exemple_traduit(examples); traduire_series(); reset(ids)
print('ok', ids)
