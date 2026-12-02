#!/usr/bin/env python3
"""Mise en place de « Les événements et chronologies » (création originale, refonte R3 de décembre 2026).

Fil rouge : la boutique de Sample Database. Le chiffre d'affaires mensuel bondit en janvier 2027 (+56 %) parce que le
panier moyen passe d'environ 57 $ à 81 $ (même histoire que « Le mode Recherche de l'IA » : chronologie
« Événements commerciaux », événement « Nouvelle grille tarifaire »).

État de départ (aucun événement visible au début de la vidéo) :
  - nombres au format français ; collection « Examples » -> « Exemples » ; tables et colonnes utiles en français ;
  - collection « Ventes » : questions « Chiffre d'affaires par mois » (courbe), « Panier moyen par mois » (courbe),
    « Commandes par mois » (barres), de juillet 2026 à décembre 2027 ; tableau de bord « Suivi des ventes » ;
  - chronologie « Événements commerciaux » dans « Ventes », avec un événement « Webinaire clients » (sera archivé) —
    créée par preparer (voir CHRONO_INITIALE) ;
  python3 preparer_donnees.py            # une fois -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : chronologies de « Ventes » supprimées et recréées,
                                         # questions remises à leur état (sans événements), comptes des prises supprimés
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


ids_path = os.path.join(HERE, 'ids.json')
ids = json.load(open(ids_path)) if os.path.exists(ids_path) else {}
cfg = json.load(open(os.path.join(HERE, 'config.json')))
CHRONO_INITIALE = cfg.get('donnees', {}).get('chronologie_initiale', [])   # [[nom, date, description, icône], …]

# ---------- format, collections, noms français ----------
api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "}}})
for c in api('GET', '/collection'):
    if c.get('name') == 'Examples':
        api('PUT', f"/collection/{c['id']}", {"name": "Exemples"})
if not ids.get('ventes'):
    ids['ventes'] = api('POST', '/collection', {"name": "Ventes", "parent_id": None,
                                                "description": "Suivi commercial de la boutique"})['id']
VENTES = ids['ventes']

TABLES = {
    'ORDERS': ("Commandes", {'CREATED_AT': "Date de commande", 'PRODUCT_ID': "Produit", 'USER_ID': "Client",
                             'SUBTOTAL': "Sous-total", 'TOTAL': "Total", 'TAX': "Taxe", 'DISCOUNT': "Remise",
                             'QUANTITY': "Quantité", 'ID': "Identifiant"}),
    'PRODUCTS': ("Produits", {'CATEGORY': "Catégorie", 'VENDOR': "Fournisseur", 'TITLE': "Nom du produit",
                              'PRICE': "Prix", 'RATING': "Note", 'CREATED_AT': "Date de création", 'ID': "Identifiant"}),
}
T = {}
for t in api('GET', '/table'):
    if t['db_id'] == 1 and t['name'] in TABLES:
        nom, champs = TABLES[t['name']]
        T[t['name']] = t['id']
        if t['display_name'] != nom:
            api('PUT', f"/table/{t['id']}", {"display_name": nom})
        for f in api('GET', f"/table/{t['id']}/query_metadata")['fields']:
            if f['name'] in champs and f['display_name'] != champs[f['name']]:
                api('PUT', f"/field/{f['id']}", {"display_name": champs[f['name']]})
F = {f['name']: f['id'] for f in api('GET', f"/table/{T['ORDERS']}/query_metadata")['fields']}
for k in ('TOTAL', 'SUBTOTAL'):
    api('PUT', f"/field/{F[k]}", {"semantic_type": "type/Currency", "settings": {"currency": "USD"}})

PERIODE = ["between", ["field", F['CREATED_AT'], None], "2026-07-01", "2027-12-31"]
MOIS = ["field", F['CREATED_AT'], {"temporal-unit": "month"}]


def question(cle, nom, display, agg, viz, description):
    q = {"database": 1, "type": "query", "query": {"source-table": T['ORDERS'], "aggregation": [agg],
                                                   "breakout": [MOIS], "filter": PERIODE}}
    corps = {"name": nom, "display": display, "visualization_settings": viz, "dataset_query": q,
             "collection_id": VENTES, "description": description}
    if ids.get(cle):
        api('PUT', f"/card/{ids[cle]}", corps)
    else:
        ids[cle] = api('POST', '/card', {**corps, "type": "question"})['id']
    return ids[cle]


SUM = '["name","sum"]'
AVG = '["name","avg"]'
q_ca = question('q_ca', "Chiffre d'affaires par mois", 'line', ["sum", ["field", F['TOTAL'], None]],
                {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["sum"], "graph.y_axis.title_text": "Chiffre d'affaires",
                 "graph.x_axis.title_text": "Mois", "series_settings": {"sum": {"color": "#509EE3"}},
                 "column_settings": {SUM: {"number_style": "currency", "currency": "USD", "decimals": 0,
                                           "column_title": "Chiffre d'affaires"}}},
                "Somme des montants des commandes, taxes comprises.")
q_pan = question('q_pan', "Panier moyen par mois", 'line', ["avg", ["field", F['SUBTOTAL'], None]],
                 {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["avg"], "graph.y_axis.title_text": "Panier moyen",
                  "graph.x_axis.title_text": "Mois",
                  "column_settings": {AVG: {"number_style": "currency", "currency": "USD", "decimals": 2,
                                            "column_title": "Panier moyen"}},
                  "series_settings": {"avg": {"color": "#88BF4D"}}},
                 "Montant moyen d'une commande, hors taxes.")
q_cmd = question('q_cmd', "Commandes par mois", 'bar', ["count"],
                 {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["count"], "graph.y_axis.title_text": "Commandes",
                  "graph.x_axis.title_text": "Mois",
                  "column_settings": {'["name","count"]': {"column_title": "Commandes"}},
                  "series_settings": {"count": {"color": "#A989C5"}}},
                 "Nombre de commandes passées.")

if not ids.get('tableau'):
    d = api('POST', '/dashboard', {"name": "Suivi des ventes", "collection_id": VENTES, "width": "full",
                                   "description": "Chiffre d'affaires, panier moyen et commandes, mois par mois"})
    ids['tableau'] = d['id']
cartes = []
for i, (cid, col, row, sx, sy) in enumerate([(q_ca, 0, 0, 24, 6), (q_pan, 0, 6, 12, 6), (q_cmd, 12, 6, 12, 6)]):
    cartes.append({"id": -(i + 1), "card_id": cid, "col": col, "row": row, "size_x": sx, "size_y": sy,
                   "parameter_mappings": [], "visualization_settings": {}})
api('PUT', f"/dashboard/{ids['tableau']}", {"dashcards": cartes, "width": "full"})
json.dump(ids, open(ids_path, 'w'))

# ---------- reset : chronologies de « Ventes » (y compris archivées) supprimées puis recréées ----------
for tl in api('GET', '/timeline?archived=true') + api('GET', '/timeline'):
    if tl.get('collection_id') == VENTES:
        try: api('DELETE', f"/timeline/{tl['id']}")
        except Exception: pass
if cfg.get('donnees', {}).get('creer_chronologie', bool(CHRONO_INITIALE)):
    tl = api('POST', '/timeline', {"name": cfg['donnees'].get('chronologie_nom', "Événements commerciaux"),
                                   "description": cfg['donnees'].get('chronologie_description', ''),
                                   "icon": "star", "collection_id": VENTES, "default": False})
    for nom, date, desc, icone in CHRONO_INITIALE:
        api('POST', '/timeline-event', {"timeline_id": tl['id'], "name": nom, "description": desc,
                                        "timestamp": date + "T00:00:00Z", "time_matters": False,
                                        "timezone": "UTC", "icon": icone})
    ids['chronologie'] = tl['id']
json.dump(ids, open(ids_path, 'w'))

if '--reset' in sys.argv:
    prefixe = cfg.get('utilisateur', {}).get('email_prefixe', 'metabot')
    k = 0
    for u in api('GET', '/user?status=all&limit=500').get('data', []):
        if u['email'].startswith(prefixe) and u['email'].endswith('@example.com') and u['id'] != 1:
            try: api('DELETE', f"/user/{u['id']}"); k += 1
            except Exception as e: print('compte', u['email'], ':', e)
    print('comptes supprimés :', k)
try: api('POST', '/search/re-init')
except Exception as e: print('réindexation :', e)
print('ok', json.dumps(ids))
