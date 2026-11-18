#!/usr/bin/env python3
"""Données propres à « Metabase concepts » : l'instance filmée est le contenu d'exemple de Metabase (collection
« Examples », tableau de bord « E-commerce Insights »), réorganisé par l'auteur de la vidéo. Metabase 0.65 installe ce
même contenu d'exemple : on le TRADUIT (noms des questions, onglets, filtres, textes) et on recrée ce qui manque
(collections, tableaux de bord, modèles, métriques, collection personnelle).

  python3 preparer_donnees.py            # création (une fois, sur un Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : remet tableaux de bord, filtres et questions à l'état initial
  python3 preparer_donnees.py --perso    # APRÈS nouvel_utilisateur.py : remplit la collection personnelle du compte neuf
                                         # (questions « de travail » + tableau de bord vide « Superbe tableau de bord »)
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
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


ids_path = os.environ.get('MB_IDS', os.path.join(HERE, 'ids.json'))   # MB_IDS / MB_FRESH : instance de travail d'un sous-agent
DB = 1
# tables / champs de la base d'exemple (0.65.5) — vérifier avec GET /api/database/1/metadata si la version change
ACCOUNTS, ANALYTIC_EVENTS, FEEDBACK, INVOICES, ORDERS, PEOPLE, PRODUCTS, REVIEWS = 6, 7, 5, 8, 2, 1, 3, 4
F = dict(acc_id=24, acc_email=62, acc_plan=43, acc_seats=33, acc_created=31, acc_trial_conv=38, acc_active=42,
         acc_source=41, ev_account=45, ev_ts=35, fb_account=25, fb_rating=22, fb_date=27, inv_payment=64, inv_date=71,
         ord_created=13, ord_total=5, ord_product=14, ord_user=11, prod_category=18, ppl_source=30, ppl_state=1,
         rev_rating=19, rev_created=55)

# --- noms traduits des questions d'exemple (id 0.65.5 -> nom FR) ---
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
TEXTES = {  # cartes texte du tableau de bord d'exemple
    'Overall Business Health': "Santé globale de l'activité",
    'Business KPIs _look strong_ based on the consistent MoM revenue growth following the growth in the number of orders':
        "Les KPI de l'activité _sont solides_ : le chiffre d'affaires progresse chaque mois, au rythme du nombre de commandes",
    'Deeper Dive': 'Analyse approfondie',
    'Widget and Gizmo are our leading products, generating the most revenue and orders':
        'Widget et Gizmo sont nos produits phares : ils génèrent le plus de chiffre d\'affaires et de commandes',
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
PRODUCT_CATEGORY_DEFAUT = ['Doohickey', 'Gizmo', 'Gadget', 'Widget']


def q(table, **kw):
    return {"database": DB, "type": "query", "query": dict({"source-table": table}, **kw)}


def card(name, query, display='table', vs=None, coll=None, typ='question', desc=None, dashboard_id=None):
    b = {"name": name, "dataset_query": query, "display": display, "visualization_settings": vs or {},
         "collection_id": coll, "type": typ}
    if desc: b["description"] = desc
    if dashboard_id: b["dashboard_id"] = dashboard_id
    return api('POST', '/card', b)['id']


def dashcards_de(dash, tab_id=None, cartes=None):
    """copie des cartes d'un onglet du tableau de bord d'exemple (ids négatifs = nouvelles cartes)"""
    out = []
    for i, c in enumerate([c for c in dash['dashcards'] if (tab_id is None or c['dashboard_tab_id'] == tab_id)
                           and (cartes is None or c.get('card_id') in cartes)]):
        out.append({"id": -(i + 1), "card_id": c['card_id'], "row": c['row'], "col": c['col'], "size_x": c['size_x'],
                    "size_y": c['size_y'], "visualization_settings": c.get('visualization_settings') or {},
                    "parameter_mappings": [], "series": []})
    return out


def remise_a_plat(dashcards):
    """recolle les cartes en haut (les onglets d'origine commencent par des cartes texte qu'on ne copie pas)"""
    if not dashcards: return dashcards
    r0 = min(c['row'] for c in dashcards)
    for c in dashcards: c['row'] -= r0
    return dashcards


def etat_initial_exemple(ids):
    """tableau de bord d'exemple traduit, filtres à leur valeur par défaut"""
    d = api('GET', f"/dashboard/{ids['metrics']}")
    params = []
    for p in d['parameters']:
        p = dict(p)
        if p['name'] in FILTRES: p['name'], p['slug'] = FILTRES[p['name']]
        if p['id'] == '9d9cddd4': p['default'] = PRODUCT_CATEGORY_DEFAUT
        params.append(p)
    dcs = []
    for c in d['dashcards']:
        vs = dict(c.get('visualization_settings') or {})
        t = vs.get('text')
        if t:
            vs['text'] = TEXTES.get(t.strip(), t).replace('{{product_category}}', '{{categorie_de_produit}}')
            if 'Metabase Learn' in t: vs['text'] = 'Plus de guides et de tutoriels sur Metabase, l\'analyse et la modélisation des données : [Metabase Learn](https://www.metabase.com/learn/)\n\n'
        dcs.append({k: c[k] for k in ('id', 'card_id', 'row', 'col', 'size_x', 'size_y', 'dashboard_tab_id', 'parameter_mappings', 'series')}
                   | {"visualization_settings": vs})
    tabs = [{"id": t['id'], "name": ONGLETS.get(t['name'], t['name'])} for t in d['tabs']]
    api('PUT', f"/dashboard/{ids['metrics']}", {"name": "Indicateurs de l'entreprise", "description": "Vue d'ensemble des données d'exemple et de ventes fictives",
                                                "parameters": params, "dashcards": dcs, "tabs": tabs, "collection_id": ids['kpi'],
                                                "collection_position": 3})


def disposer_ventes(ids):
    """« Tableau de bord des ventes » comme l'original : répartition | nuage de points, puis meilleures ventes | carte"""
    L = [(7, 0, 0, 12, 8), (8, 0, 12, 12, 8), (21, 8, 0, 12, 8), (2, 8, 12, 12, 8), (18, 16, 0, 24, 6)]
    api('PUT', f"/dashboard/{ids['ventes']}", {"dashcards": [{"id": -(i + 1), "card_id": c, "row": r, "col": co, "size_x": sx,
        "size_y": sy, "visualization_settings": {}, "parameter_mappings": [], "series": []} for i, (c, r, co, sx, sy) in enumerate(L)]})


def disposer_campagnes(ids):
    """« Performance des campagnes » dans l'ordre de l'original : tunnel + abonnements, puis Sankey, puis sièges + fiche"""
    L = [(6, 0, 0, 14, 7), (16, 0, 14, 10, 7), (11, 7, 0, 24, 7), (14, 14, 0, 14, 7), (23, 14, 14, 10, 7)]
    api('PUT', f"/dashboard/{ids['campagnes']}", {"dashcards": [{"id": -(i + 1), "card_id": c, "row": r, "col": co, "size_x": sx,
        "size_y": sy, "visualization_settings": {}, "parameter_mappings": [], "series": []} for i, (c, r, co, sx, sy) in enumerate(L)]})


# ------------------------------------------------------------------ --reset
if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    etat_initial_exemple(ids)
    disposer_campagnes(ids)
    disposer_ventes(ids)
    # tableau de bord en cours de construction au début de la vidéo : une seule carte (jauge)
    api('PUT', f"/dashboard/{ids['stats']}", {"dashcards": [{"id": -1, "card_id": 22, "row": 0, "col": 0, "size_x": 8, "size_y": 6,
                                                             "visualization_settings": {}, "parameter_mappings": [], "series": []}], "tabs": []})
    # questions créées pendant la prise précédente (id > dernier id de la préparation) : supprimées
    for c in api('GET', '/card'):
        if c['id'] > ids['max_card'] and c['id'] not in ids.get('perso_cards', []):
            api('DELETE', f"/card/{c['id']}")
    # la question de tableau de bord « Commandes par mois et par catégorie » : couleurs d'origine
    api('PUT', f"/card/{ids['q_mois_cat']}", {"visualization_settings": ids['q_mois_cat_vs'], "name": "Commandes par mois et par catégorie"})
    print('reset ok'); sys.exit()

# ------------------------------------------------------------------ --perso (après nouvel_utilisateur.py)
if '--perso' in sys.argv:
    ids = json.load(open(ids_path))
    email = open(os.environ.get('MB_FRESH', os.path.join(HERE, 'fresh_user.txt'))).read().strip()
    u = [x for x in api('GET', '/user')['data'] if x['email'] == email][0]
    pc = [c for c in api('GET', '/collection?personal-only=true') if c.get('personal_owner_id') == u['id']][0]['id']
    perso = []
    CA_M = ["field", F['ord_created'], {"temporal-unit": "month"}]
    CAT = ["field", F['prod_category'], {"source-field": F['ord_product']}]
    for nom, disp, qq in [
        ("Tendance Aerodynamic Copper Knife", 'smartscalar', q(ORDERS, aggregation=[["count"]], breakout=[CA_M])),
        ("NE PAS PUBLIER : performance de la campagne", 'table', q(ACCOUNTS)),
        ("exemple", 'table', q(ORDERS)),
        ("Tendance Heavy-Duty Silk Chair", 'smartscalar', q(ORDERS, aggregation=[["count"]], breakout=[CA_M])),
        ("Abonnement le plus récent", 'object', q(ACCOUNTS, **{"order-by": [["desc", ["field", F['acc_created'], None]]], "limit": 1})),
        ("Commandes par source et par tranche d'âge", 'bar', q(ORDERS, aggregation=[["count"]], breakout=[["field", F['ppl_source'], {"source-field": F['ord_user']}]])),
        ("Commandes par source et par tranche d'âge - Copie", 'bar', q(ORDERS, aggregation=[["count"]], breakout=[["field", F['ppl_source'], {"source-field": F['ord_user']}]])),
        ("Chiffre d'affaires trimestriel - Copie", 'bar', q(ORDERS, aggregation=[["sum", ["field", F['ord_total'], None]]], breakout=[["field", F['ord_created'], {"temporal-unit": "quarter"}]])),
        ("test", 'table', q(PRODUCTS)),
        ("test - Copie", 'table', q(PRODUCTS)),
        ("essai", 'line', q(ORDERS, aggregation=[["count"]], breakout=[CA_M])),
        ("essai 17-02-2025", 'table', q(REVIEWS)),
        ("essai graphique en barres", 'bar', q(ORDERS, aggregation=[["count"]], breakout=[CAT])),
        ("pourquoi ce graphique est-il si bizarre ?", 'line', q(ORDERS, aggregation=[["count"]], breakout=[CA_M, CAT])),
    ]:
        perso.append(card(nom, qq, disp, coll=pc))
    # tableau de bord vide qu'on construit pendant la vidéo (enregistré dans la collection personnelle)
    d = api('POST', '/dashboard', {"name": "Superbe tableau de bord", "collection_id": pc})
    ids.update(perso_cards=perso, perso_dash=d['id'], perso_coll=pc)
    json.dump(ids, open(ids_path, 'w'))
    print('perso ok', pc, d['id'])
    sys.exit()

# ------------------------------------------------------------------ création (une fois)
racine = 'root'
exemples = [c for c in api('GET', '/collection') if c['name'] == 'Examples' or c['name'] == 'Exemples'][0]['id']
api('PUT', f'/collection/{exemples}', {"name": "Exemples"})
coll = {}
for nom, parent in [("KPI principaux", None), ("Marketing", None), ("Campagnes", "Marketing"), ("Produit", None),
                    ("Ventes", None), ("T1-2025", "Ventes")]:
    coll[nom] = api('POST', '/collection', {"name": nom, "parent_id": coll[parent] if parent else None,
                                            "description": "Quelques exemples pour démarrer" if nom == "KPI principaux" else None})['id']
for cid, nom in NOMS.items():
    api('PUT', f'/card/{cid}', {"name": nom})

ids = {"exemples": exemples, "kpi": coll["KPI principaux"], "metrics": 1}
ex = api('GET', '/dashboard/1')
etat_initial_exemple(ids)

# « Tableau de bord des ventes » = onglet Portfolio Performance ; « Performance des campagnes » = onglet Website Analysis
ventes = api('POST', '/dashboard', {"name": "Tableau de bord des ventes", "collection_id": coll["KPI principaux"],
                                    "description": "Vue d'ensemble des données d'exemple et de ventes fictives"})['id']
api('PUT', f'/dashboard/{ventes}', {"width": "fixed", "collection_position": 2,
                                    "dashcards": remise_a_plat(dashcards_de(ex, 2, cartes={7, 8, 21, 2, 18}))})
camp = api('POST', '/dashboard', {"name": "Performance des campagnes", "collection_id": coll["KPI principaux"],
                                  "description": "Vue d'ensemble des données d'exemple et de ventes fictives"})['id']
api('PUT', f'/dashboard/{camp}', {"width": "fixed", "collection_position": 1,
                                  "dashcards": remise_a_plat(dashcards_de(ex, 3, cartes={6, 16, 11, 14, 23}))})
ids['campagnes'] = camp
disposer_campagnes(ids)
stats = api('POST', '/dashboard', {"name": "Statistiques clients", "collection_id": exemples})['id']

# --- modèles (collection Exemples) ---
modeles = {}
modeles['prospects'] = card("Prospects", q(PEOPLE, filter=["=", ["field", F['ppl_source'], None], "Organic", "Google"]), coll=exemples, typ='model', desc="Un modèle")
modeles['abonnements'] = card("Abonnements", q(ACCOUNTS, filter=["=", ["field", F['acc_active'], None], True]), coll=exemples, typ='model', desc="Un modèle")
modeles['enquete'] = card("Réponses à l'enquête", q(FEEDBACK, joins=[{"source-table": ACCOUNTS, "alias": "Accounts", "strategy": "left-join",
    "condition": ["=", ["field", F['fb_account'], None], ["field", F['acc_id'], {"join-alias": "Accounts"}]],
    "fields": [["field", F['acc_email'], {"join-alias": "Accounts"}], ["field", F['acc_plan'], {"join-alias": "Accounts"}],
               ["field", F['acc_seats'], {"join-alias": "Accounts"}]]}]), coll=exemples, typ='model', desc="Un modèle")
modeles['tickets'] = card("Tickets", q(REVIEWS, filter=["<=", ["field", F['rev_rating'], None], 2]), coll=exemples, typ='model', desc="Un modèle")
api('PUT', '/card/1', {"description": "Un modèle"})

# --- métriques (collection Exemples) ; Nombre de commandes (19) et Chiffre d'affaires (9) existent déjà ---
metriques = {}
metriques['arr'] = card("ARR", q(INVOICES, aggregation=[["sum", ["field", F['inv_payment'], None]]]), 'line', coll=coll["KPI principaux"], typ='metric',
                        desc="Métrique de référence du revenu annuel récurrent")
metriques['conversion'] = card("Taux de conversion", q(ACCOUNTS, aggregation=[["share", ["=", ["field", F['acc_trial_conv'], None], True]]]), 'line', coll=exemples, typ='metric',
                               desc="Part des essais convertis en clients")
metriques['csat'] = card("Score de satisfaction client", q(FEEDBACK, aggregation=[["avg", ["field", F['fb_rating'], None]]]), 'line', coll=exemples, typ='metric',
                         desc="Score de satisfaction client")
metriques['dau'] = card("Utilisateurs actifs quotidiens", q(ANALYTIC_EVENTS, aggregation=[["distinct", ["field", F['ev_account'], None]]]), 'line', coll=exemples, typ='metric',
                        desc="Métrique DAU")
metriques['effectif'] = card("Effectif", q(ACCOUNTS, aggregation=[["sum", ["field", F['acc_seats'], None]]]), 'line', coll=exemples, typ='metric', desc="Une métrique")
api('PUT', '/card/19', {"description": "Métrique de référence du nombre de commandes passées"})
api('PUT', '/card/9', {"description": "Métrique de référence du chiffre d'affaires, toutes gammes confondues"})
# ARR épinglée dans « KPI principaux » (graphique), modèles épinglés dans « Exemples »
api('PUT', f"/card/{metriques['arr']}", {"collection_position": 1})
# la métrique « Score de satisfaction client » est aussi visible à la racine de « Nos analyses »
api('PUT', f"/card/{metriques['csat']}", {"collection_id": None})

# --- tableau de bord final « Superbe tableau de bord » (KPI principaux) ---
sup = api('POST', '/dashboard', {"name": "Superbe tableau de bord", "collection_id": coll["KPI principaux"]})['id']
CA_M = ["field", F['ord_created'], {"temporal-unit": "month"}]
CAT = ["field", F['prod_category'], {"source-field": F['ord_product']}]
vs_mc = {"stackable.stack_type": "stacked", "graph.dimensions": ["CREATED_AT", "CATEGORY"], "graph.metrics": ["count"]}
q_mois_cat = card("Commandes par mois et par catégorie", q(ORDERS, aggregation=[["count"]], breakout=[CA_M, CAT],
                  filter=["time-interval", ["field", F['ord_created'], None], -12, "month"]), 'bar', vs_mc, coll=coll["KPI principaux"], dashboard_id=sup)
q_mois = card("Commandes, nombre, regroupées par Created At : mois", q(ORDERS, aggregation=[["count"]], breakout=[CA_M]), 'bar',
              {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["count"]}, coll=coll["KPI principaux"], dashboard_id=sup)
L = [(q_mois_cat, 0, 0, 12, 6), (q_mois, 0, 12, 12, 6), (22, 6, 0, 12, 6), (6, 6, 12, 12, 6), (3, 12, 0, 12, 6),
     (29, 12, 12, 6, 3), (26, 12, 18, 6, 3), (23, 15, 12, 12, 5)]
api('PUT', f'/dashboard/{sup}', {"width": "fixed", "dashcards": [{"id": -(i + 1), "card_id": c, "row": r, "col": co, "size_x": sx, "size_y": sy,
    "visualization_settings": {}, "parameter_mappings": [], "series": []} for i, (c, r, co, sx, sy) in enumerate(L)]})

ids.update(ventes=ventes, campagnes=camp, stats=stats, superbe=sup, q_mois_cat=q_mois_cat, q_mois_cat_vs=vs_mc,
           modeles=modeles, metriques=metriques, collections=coll,
           max_card=max(c['id'] for c in api('GET', '/card')))
json.dump(ids, open(ids_path, 'w'), indent=1)
api('POST', '/dashboard/1/query_metadata') if False else None
print('ok', json.dumps(ids))
