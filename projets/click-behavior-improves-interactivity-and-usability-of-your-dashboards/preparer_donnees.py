#!/usr/bin/env python3
"""Données propres à « Click Behavior improves interactivity and usability of your dashboards » (035, short vertical).

Base : preparer_donnees.py de 014 (même tableau de bord d'exemple remanié). Différences 035 : l'onglet « Démographie »
reprend les 8 cartes de l'original (Revenue by state, Buyers by age group, Revenue per age group / individual age,
Product category orders per age group / individual age, Orders per source per age group / individual age), toutes
reliées au filtre « Emplacement » ; « Acheteurs par tranche d'âge » est créée (absente de l'exemple 0.65) ;
--reset retire le comportement au clic (click_behavior) posé pendant la prise.

Texte d'origine (014) :

L'original filme le tableau de bord d'exemple « E-commerce insights » (version cloud de 2024) : onglets Overview /
Portfolio performance / Demographics, 4 filtres vides Vendor / Date Range / Category / Location. On reprend tel quel le
remaniement de la vidéo 013 (projets/how-to-use-dashboard-filters/preparer_donnees.py, partie 1) : exemple 0.65 traduit
(« Aperçu e-commerce », onglets « Vue d'ensemble » / « Performance du portefeuille » / « Démographie », filtres
« Fournisseur » / « Période » / « Catégorie » / « Emplacement » vides). Le « Tableau de bord formidable » de 013 n'est pas créé.

  python3 preparer_donnees.py            # création (une fois, Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : exemple remis dans son état de départ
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
P_ID, P_TITLE, P_CATEGORY, P_STATE, P_VENDOR_F = 8, 17, 18, 1, 34
EX = 1   # tableau de bord d'exemple
HAUTEUR = 6   # rangées de 6 : cartes de la même hauteur que dans l'original (≈ 266 px), tout tient à l'écran
DEMO_CARTES = [2, 4, 28, 33, 18, 35, 36]   # 035 : cartes de l'onglet Démographie (+ « Acheteurs », créée)
POS_DEMO = {2: (1, 0, 10, HAUTEUR), 'acheteurs': (1, 10, 14, HAUTEUR), 28: (2 + HAUTEUR, 0, 10, HAUTEUR),
            33: (2 + HAUTEUR, 10, 14, HAUTEUR), 4: (2 + 2 * HAUTEUR, 0, 10, HAUTEUR), 18: (2 + 2 * HAUTEUR, 10, 14, HAUTEUR),
            36: (2 + 3 * HAUTEUR, 0, 10, HAUTEUR), 35: (2 + 3 * HAUTEUR, 10, 14, HAUTEUR)}
POS_TITRES = {"Qui sont nos clients, et où sont-ils ?": (0, 0, 24, 1), "Analyse par âge": (1 + HAUTEUR, 0, 24, 1)}
PIVOT = 10   # « Orders according to source per quarter » (tableau croisé)
# rangées fixes de l'onglet 1 (idempotent) : tableau croisé en 14, puis « Analyse approfondie » et ses cartes décalées de 8
RANGEES = {PIVOT: 14, 20: 24, 13: 24, 24: 31}
RANGEES_TEXTE = {'Analyse approfondie': 22, 'Widget et Gizmo': 23}

NOMS = {  # questions d'exemple visibles (mêmes traductions que les vidéos 001 / 002)
    15: "Chiffre d'affaires par trimestre", 34: "Remises accordées par trimestre", 30: "Clients uniques par mois",
    39: "Total des commandes ce trimestre", 17: "Objectif de chiffre d'affaires du trimestre",
    12: "Chiffre d'affaires et commandes dans le temps", 24: "Commandes par catégorie de produit",
    10: "Commandes par source et par trimestre", 13: "Chiffre d'affaires par catégorie de produit",
    20: "Total des commandes par catégorie de produit", 21: "Produits les plus vendus", 22: "Note moyenne des produits",
    7: "Répartition des produits", 8: "Montant des commandes et remise accordée", 18: "Commandes par catégorie et par âge",
    3: "Satisfaction client par catégorie", 5: "Réponses à l'enquête client", 38: "Répartition de la valeur des commandes par catégorie",
    2: "Chiffre d'affaires par État", 4: "Commandes par catégorie et par tranche d'âge",
    36: "Commandes par source et par tranche d'âge", 35: "Commandes par source et par âge", 28: "Chiffre d'affaires par tranche d'âge",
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
        if c['dashboard_tab_id'] == t3 and c.get('card_id') not in DEMO_CARTES + [ids['acheteurs']] and c['id'] not in ids['titres_demo']:
            continue                                     # ancien contenu « Website Analysis » retiré
        vs = dict(c.get('visualization_settings') or {})
        vs.pop('click_behavior', None)                   # 035 : posé pendant la prise
        if vs.get('text'):
            vs['text'] = TEXTES.get(vs['text'].strip(), vs['text']).replace('{{product_category}}', '{{categorie}}')
        maps = [m for m in c['parameter_mappings'] if m['parameter_id'] != P_GROUP]
        if c.get('card_id') in DEMO_CARTES + [ids['acheteurs']]:   # onglet Démographie : Période, Catégorie, Fournisseur
            jointure = c['card_id'] in ids['jointure_products']
            def prod(fid):                               # jointure explicite « Products » ou clé étrangère Product ID
                return (["field", fid, {"base-type": "type/Text", "join-alias": "Products"}] if jointure
                        else ["field", fid, {"base-type": "type/Text", "source-field": O_PRODUCT}])
            for pid, f in ((P_DATE, ["field", "CREATED_AT", {"base-type": "type/DateTime"}]), (P_CAT, prod(P_CATEGORY)),
                           (P_VENDOR, prod(P_VENDOR_F))):
                if not any(m['parameter_id'] == pid for m in maps):
                    maps.append({"parameter_id": pid, "card_id": c['card_id'], "target": ["dimension", f, {"stage-number": 0}]})
        if c.get('card_id') and str(c['card_id']) in ids['loc_cartes'] and not any(m['parameter_id'] == P_LOC for m in maps):
            maps.append({"parameter_id": P_LOC, "card_id": c['card_id'], "target": ids['loc_cartes'][str(c['card_id'])]})
        dc = ({k: c[k] for k in ('id', 'card_id', 'row', 'col', 'size_x', 'size_y', 'dashboard_tab_id', 'series')}
              | {"visualization_settings": vs, "parameter_mappings": maps})
        if c['dashboard_tab_id'] == t3:                  # 035 : disposition absolue de l'onglet Démographie (idempotent)
            pos = POS_DEMO.get(c.get('card_id') if c.get('card_id') != ids['acheteurs'] else 'acheteurs') if c.get('card_id') \
                else POS_TITRES.get((vs.get('text') or '').strip())
            if pos: dc.update(zip(('row', 'col', 'size_x', 'size_y'), pos))
        # 014 : comme l'original, le tableau croisé « Commandes par source et par trimestre » juste sous le graphique
        # « Chiffre d'affaires et commandes dans le temps » (rangée 14), tout le dessous de l'onglet décalé de 8 rangées
        if c['dashboard_tab_id'] == t1:
            txt = (vs.get('text') or '')
            r = RANGEES.get(c.get('card_id')) if c.get('card_id') else next((v for k, v in RANGEES_TEXTE.items() if txt.startswith(k)), None)
            if r is not None: dc['row'] = r
        dcs.append(dc)
    api('PUT', f'/dashboard/{EX}', {"name": "Aperçu e-commerce", "description": "Vue d'ensemble des données d'exemple et de ventes fictives",
                                    "parameters": PARAMS, "dashcards": dcs,
                                    "tabs": [{"id": t1, "name": "Vue d'ensemble"}, {"id": t2, "name": "Performance du portefeuille"},
                                             {"id": t3, "name": "Démographie"}]})


def traduire_series():
    """014 (QA) : légende et infobulle de « Chiffre d'affaires et commandes dans le temps » en français (séries « Revenue » /
    « Orders » et colonne « Somme de Discount » de l'exemple) ; idempotent"""
    vs = api('GET', '/card/12')['visualization_settings']
    vs['series_settings']['sum']['title'] = "Chiffre d'affaires"
    vs['series_settings']['sum_2']['title'] = 'Commandes'
    vs.setdefault('column_settings', {}).update({'["name","sum_3"]': {"column_title": "Somme des remises"},
                                                 '["name","count"]': {"column_title": "Nombre de commandes"}})
    q = api('GET', '/card/12')['dataset_query']
    for ag in q['stages'][0]['aggregation']:        # infobulle : colonnes supplémentaires nommées par leur agrégation
        if ag[0] == 'sum' and ag[2][2] == 3: ag[1]['display-name'] = 'Somme des remises'
        if ag[0] == 'count': ag[1]['display-name'] = 'Nombre de commandes'
    api('PUT', '/card/12', {"visualization_settings": vs, "dataset_query": q})


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    exemple_initial(ids)
    traduire_series()
    for c in api('GET', '/card'):                        # rien n'est créé en vidéo ; par sécurité
        if c['id'] > ids['max_card']: api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

# ------------------------------------------------------------------ création (une fois)
exemples = [c for c in api('GET', '/collection') if c['name'] in ('Examples', 'Exemples')][0]['id']
api('PUT', f'/collection/{exemples}', {"name": "Exemples"})
for cid, nom in NOMS.items():
    api('PUT', f'/card/{cid}', {"name": nom})

# 035 : « Buyers by age group » (absente de l'exemple 0.65) : acheteurs distincts par tranche d'âge, barres violettes
q28 = api('GET', '/card/28')['dataset_query']
q = json.loads(json.dumps(q28))
q['stages'][0]['aggregation'] = [["distinct", {}, ["field", {"base-type": "type/Integer"}, "USER_ID"]]]
for st in q['stages']:
    for a in st['aggregation']: a[1].pop('lib/uuid', None)
acheteurs = api('POST', '/card', {"name": "Acheteurs par tranche d'âge", "display": "bar", "dataset_query": q,
                                  "collection_id": exemples,
                                  "visualization_settings": {"graph.dimensions": ["Age"], "graph.metrics": ["count"],
                                                             "graph.y_axis.title_text": "Acheteurs", "graph.x_axis.title_text": "Âge"}})['id']
vs = api('GET', f'/card/{acheteurs}')
mcol = [m['name'] for m in vs['result_metadata'] if m['name'] != 'Age'] if vs.get('result_metadata') else ['count']
api('PUT', f'/card/{acheteurs}', {"visualization_settings": {"graph.dimensions": ["Age"], "graph.metrics": mcol,
      "graph.y_axis.title_text": "Acheteurs", "graph.x_axis.title_text": "Âge",
      "series_settings": {mcol[0]: {"color": "#A989C5", "title": "Acheteurs"}}}})

# onglet 3 de l'exemple -> « Démographie » (titres de section + 8 cartes de l'original)
d = api('GET', f'/dashboard/{EX}')
t1, t2, t3 = [t['id'] for t in d['tabs']]
garde = []
for c in d['dashcards']:
    if c['dashboard_tab_id'] == t3: continue
    if c.get('card_id') in DEMO_CARTES: continue        # déplacées dans Démographie
    garde.append({k: c[k] for k in ('id', 'card_id', 'row', 'col', 'size_x', 'size_y', 'dashboard_tab_id', 'series',
                                    'visualization_settings', 'parameter_mappings')})
def titre(texte, row, i):
    return {"id": -i, "card_id": None, "row": row, "col": 0, "size_x": 24, "size_y": 1, "dashboard_tab_id": t3, "series": [],
            "parameter_mappings": [], "visualization_settings": {"virtual_card": {"name": None, "display": "heading",
            "visualization_settings": {}, "dataset_query": {}, "archived": False}, "text": texte, "dashcard.background": False}}
def carte(i, cid, row, col, sx, sy):
    return {"id": -i, "card_id": cid, "row": row, "col": col, "size_x": sx, "size_y": sy, "dashboard_tab_id": t3, "series": [],
            "visualization_settings": {}, "parameter_mappings": []}
H = HAUTEUR
demo = [titre("Qui sont nos clients, et où sont-ils ?", 0, 1),
        carte(2, 2, 1, 0, 10, H), carte(3, acheteurs, 1, 10, 14, H),
        titre("Analyse par âge", 1 + H, 4),
        carte(5, 28, 2 + H, 0, 10, H), carte(6, 33, 2 + H, 10, 14, H),
        carte(7, 4, 2 + 2 * H, 0, 10, H), carte(8, 18, 2 + 2 * H, 10, 14, H),
        carte(9, 36, 2 + 3 * H, 0, 10, H), carte(10, 35, 2 + 3 * H, 10, 14, H)]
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
jointure_products = [cid for cid in DEMO_CARTES
                     if any(j.get('alias') == 'Products' for j in api('GET', f'/card/{cid}')['dataset_query']['stages'][0].get('joins', []))]
ids = {"exemples": exemples, "tabs": [t1, t2, t3], "titres_demo": titres_demo, "loc_cartes": loc, "acheteurs": acheteurs,
       "jointure_products": jointure_products}

ids.update(max_card=max(c['id'] for c in api('GET', '/card')))
json.dump(ids, open(ids_path, 'w'), indent=1)
exemple_initial(ids)
traduire_series()
print('ok', json.dumps(ids))
