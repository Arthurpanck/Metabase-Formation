#!/usr/bin/env python3
"""Données propres à « New in v65: Events on dashboards » (037).

L'original filme le tableau de bord d'exemple « E-commerce Insights » de Metabase 0.65 (onglets Overview / Portfolio
Performance / Website Analysis, filtres Date Range / Date Grouping / Product Category (4 sélections) / Vendor), avec une
timeline d'événements dans la collection « Examples » (« Product Release », « Marketing Re-branding »).
Metabase 0.65.6.1 installe ce même exemple : on le TRADUIT (noms des questions, onglets, filtres, textes, séries) comme
dans les vidéos 001 / 013 / 014, et on crée la timeline et ses deux événements, traduits.

  python3 preparer_donnees.py            # création (une fois, Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : exemple et événements remis dans leur état de départ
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


EX = 1   # tableau de bord d'exemple
NOMS = {  # mêmes traductions que la vidéo 001 (projets/metabase-concepts)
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
        'Ci-dessous, la répartition des produits et leurs performances, filtrées sur {{product_category}}',
    'Customer Satisfaction': 'Satisfaction client',
    'Super important customer ratings for our products': 'Les notes de nos clients, essentielles pour nos produits',
    'Website Analysis': 'Analyse du site web',
    'Take a look into our customer funnel and website performance': 'Le tunnel client et les performances du site web',
    'Appendix': 'Annexe',
}
ONGLETS = {'Overview': "Vue d'ensemble", 'Portfolio Performance': 'Performance du portefeuille', 'Website Analysis': 'Analyse du site web'}
# slugs inchangés (la carte texte de l'onglet 2 garde sa variable {{product_category}})
FILTRES = {'Date Range': 'Période', 'Date Grouping': 'Regroupement temporel', 'Product Category': 'Catégorie de produit',
           'Vendor': 'Fournisseur'}
PRODUCT_CATEGORY_DEFAUT = ['Doohickey', 'Gizmo', 'Gadget', 'Widget']

TXT = json.load(open(os.path.join(HERE, 'textes.json')))   # timeline et événements (noms FR, dates, icônes)


def exemple_initial():
    d = api('GET', f'/dashboard/{EX}')
    params = []
    for p in d['parameters']:
        p = dict(p)
        p['name'] = FILTRES.get(p['name'], p['name'])
        if p['id'] == '9d9cddd4': p['default'] = PRODUCT_CATEGORY_DEFAUT
        params.append(p)
    dcs = []
    for c in d['dashcards']:
        vs = dict(c.get('visualization_settings') or {})
        t = vs.get('text')
        if t:
            vs['text'] = TEXTES.get(t.strip(), t)
            if 'Metabase Learn' in t:
                vs['text'] = "Plus de guides et de tutoriels sur Metabase, l'analyse et la modélisation des données : [Metabase Learn](https://www.metabase.com/learn/)\n\n"
        dcs.append({k: c[k] for k in ('id', 'card_id', 'row', 'col', 'size_x', 'size_y', 'dashboard_tab_id', 'parameter_mappings', 'series')}
                   | {"visualization_settings": vs})
    tabs = [{"id": t['id'], "name": ONGLETS.get(t['name'], t['name'])} for t in d['tabs']]
    api('PUT', f'/dashboard/{EX}', {"name": TXT['dash'], "description": "Vue d'ensemble des données d'exemple et de ventes fictives",
                                    "parameters": params, "dashcards": dcs, "tabs": tabs})


def traduire_series():
    """légende et infobulle de « Chiffre d'affaires et commandes dans le temps » (séries Revenue / Orders) ; idempotent (014)"""
    card = api('GET', '/card/12')
    vs = card['visualization_settings']
    vs.setdefault('series_settings', {}).setdefault('sum', {})['title'] = "Chiffre d'affaires"
    vs['series_settings'].setdefault('sum_2', {})['title'] = 'Commandes'
    vs.setdefault('column_settings', {}).update({'["name","sum_3"]': {"column_title": "Somme des remises"},
                                                 '["name","count"]': {"column_title": "Nombre de commandes"}})
    q = card['dataset_query']
    for ag in q.get('stages', [{}])[0].get('aggregation', []):
        if ag[0] == 'sum' and isinstance(ag[2], list) and ag[2][2] == 3: ag[1]['display-name'] = 'Somme des remises'
        if ag[0] == 'count': ag[1]['display-name'] = 'Nombre de commandes'
    api('PUT', '/card/12', {"visualization_settings": vs, "dataset_query": q})


def evenements(coll):
    """timeline de la collection Exemples + ses 2 événements, recréés à l'identique (les autres timelines sont supprimées)"""
    for tl in api('GET', '/timeline?archived=false') + api('GET', '/timeline?archived=true'):
        api('DELETE', f"/timeline/{tl['id']}")
    tl = api('POST', '/timeline', {"name": TXT['timeline'], "collection_id": coll, "icon": TXT.get('timeline_icone', 'star'),
                                   "default": False, "archived": False})
    for e in TXT['evenements']:
        api('POST', '/timeline-event', {"timeline_id": tl['id'], "name": e['nom'], "description": e.get('description'),
                                        "timestamp": e['date'] + "T00:00:00Z", "time_matters": False, "timezone": "UTC",
                                        "icon": e['icone'], "archived": False})
    return tl['id']


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    exemple_initial(); traduire_series()
    ids['timeline'] = evenements(ids['exemples'])
    json.dump(ids, open(ids_path, 'w'), indent=1)
    for c in api('GET', '/card'):                        # rien n'est créé en vidéo ; par sécurité
        if c['id'] > ids['max_card']: api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

# ------------------------------------------------------------------ création (une fois)
exemples = [c for c in api('GET', '/collection') if c['name'] in ('Examples', 'Exemples')][0]['id']
api('PUT', f'/collection/{exemples}', {"name": "Exemples"})
for cid, nom in NOMS.items():
    try: api('PUT', f'/card/{cid}', {"name": nom})
    except SystemExit as e: print('nom ignoré', cid, e)
ids = {"exemples": exemples, "max_card": max(c['id'] for c in api('GET', '/card'))}
exemple_initial(); traduire_series()
ids['timeline'] = evenements(exemples)
json.dump(ids, open(ids_path, 'w'), indent=1)
print('ok', json.dumps(ids))
