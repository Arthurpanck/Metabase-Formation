#!/usr/bin/env python3
"""Mise en place de la vidéo 066 « New in v65: AI Research mode ».

L'original interroge un jeu de données « saison des citrouilles » (métriques « Lost sales… », chronologie « Hub events »).
Transposé sur Sample Database, où le chiffre d'affaires bondit réellement en janvier 2027 (+56 % sur décembre) parce que
le panier moyen passe d'environ 56 $ à 81 $ dans toutes les catégories, alors que le nombre de commandes ne progresse que de 9 %.

État de départ :
  - nombres au format français ; collection « Examples » -> « Exemples » ;
  - tables et colonnes utiles renommées en français (les dimensions de la Recherche reprennent ces noms) ;
  - 4 métriques sur Commandes, sans filtre de date, regroupées par mois : « Chiffre d'affaires », « Nombre de commandes »,
    « Panier moyen » (« Remises accordées », créée, est mise à la corbeille) ; les métriques d'exemple « Revenue » et « Number of Orders » (filtrées sur le
    trimestre en cours) sont mises à la corbeille ;
  - chronologie « Événements commerciaux » (4 événements autour de janvier 2027), comme « Hub events » dans l'original ;
  - Metabot / Recherche reliés au fournisseur Anthropic, modèle Haiku 5.5 (la clé est posée une fois, hors dépôt :
    variable ANTHROPIC_KEY, jamais écrite ni affichée ; elle reste ensuite dans la base de Metabase et dans l'instantané).

  python3 preparer_donnees.py            # une fois -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les comptes et les Recherches des prises précédentes
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, sys, time, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
MODELE = 'anthropic/claude-haiku-5-5'


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


def reglage(cle):
    return next((s.get('value') for s in api('GET', '/setting') if s['key'] == cle), None)


def supprimer_recherches():
    n = 0
    for x in api('GET', '/search?models=exploration&archived=false')['data'] + \
             api('GET', '/search?models=exploration&archived=true')['data']:
        try: api('DELETE', f"/exploration/{x['id']}"); n += 1
        except Exception as e: print('recherche', x.get('name'), ':', e)
    return n


if '--reset' in sys.argv:
    cfg = json.load(open(os.path.join(HERE, 'config.json')))
    prefixe = cfg.get('utilisateur', {}).get('email_prefixe', 'metabot')
    n = supprimer_recherches()
    k = 0
    for u in api('GET', '/user?status=all&limit=500').get('data', []):
        if u['email'].startswith(prefixe) and u['email'].endswith('@example.com') and u['id'] != 1:
            try: api('DELETE', f"/user/{u['id']}"); k += 1
            except Exception as e: print('compte', u['email'], ':', e)
    print('reset ok :', n, 'recherche(s),', k, 'compte(s) supprimé(s) ; IA configurée :', reglage('llm-metabot-configured?'))
    sys.exit()

# ---------- format, collection, noms français ----------
api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "}}})
ex = [c for c in api('GET', '/collection') if c.get('name') in ('Examples', 'Exemples')]
if ex:
    api('PUT', f"/collection/{ex[0]['id']}", {"name": "Exemples"})

TABLES = {
    'ORDERS': ("Commandes", {'CREATED_AT': "Date de commande", 'PRODUCT_ID': "Produit", 'USER_ID': "Client",
                             'SUBTOTAL': "Sous-total", 'TOTAL': "Total", 'TAX': "Taxe", 'DISCOUNT': "Remise",
                             'QUANTITY': "Quantité", 'ID': "Identifiant"}),
    'PRODUCTS': ("Produits", {'CATEGORY': "Catégorie", 'VENDOR': "Fournisseur", 'TITLE': "Nom du produit",
                              'PRICE': "Prix", 'RATING': "Note", 'CREATED_AT': "Date de création", 'EAN': "EAN",
                              'ID': "Identifiant"}),
    'PEOPLE': ("Clients", {'SOURCE': "Source", 'STATE': "État", 'CITY': "Ville", 'NAME': "Nom", 'EMAIL': "E-mail",
                           'CREATED_AT': "Date d'inscription", 'BIRTH_DATE': "Date de naissance", 'ZIP': "Code postal",
                           'ADDRESS': "Adresse", 'LATITUDE': "Latitude", 'LONGITUDE': "Longitude",
                           'PASSWORD': "Mot de passe", 'ID': "Identifiant"}),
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
# montants en dollars (axes et infobulles des graphiques de la Recherche : « $80 » au lieu de « 80 »)
for k in ('TOTAL', 'SUBTOTAL', 'DISCOUNT', 'TAX'):
    api('PUT', f"/field/{F[k]}", {"semantic_type": "type/Currency", "settings": {"currency": "USD"}})

# ---------- métriques ----------
ids_path = os.path.join(HERE, 'ids.json')
ids = json.load(open(ids_path)) if os.path.exists(ids_path) else {}
for c in api('GET', '/card?f=all'):
    if c['type'] == 'metric' and c['name'] in ('Revenue', 'Number of Orders'):
        api('PUT', f"/card/{c['id']}", {"archived": True})


def metrique(cle, nom, agg, description):
    if ids.get(cle):
        return
    q = {"database": 1, "type": "query", "query": {
        "source-table": T['ORDERS'], "aggregation": [agg],
        "breakout": [["field", F['CREATED_AT'], {"temporal-unit": "month"}]]}}
    c = api('POST', '/card', {"name": nom, "type": "metric", "display": "line", "visualization_settings": {},
                              "description": description, "dataset_query": q, "collection_id": ex[0]['id'] if ex else None})
    ids[cle] = c['id']


metrique('ca', "Chiffre d'affaires", ["sum", ["field", F['TOTAL'], None]],
         "Somme des montants des commandes (taxes comprises).")
metrique('commandes', "Nombre de commandes", ["count"], "Nombre de commandes passées.")
metrique('panier', "Panier moyen", ["avg", ["field", F['SUBTOTAL'], None]],
         "Montant moyen d'une commande, hors taxes.")
metrique('remises', "Remises accordées", ["sum", ["field", F['DISCOUNT'], None]],
         "Somme des remises accordées sur les commandes.")
# « Remises accordées » à la corbeille : avec elle, le plan retient tantôt 3, tantôt 4 métriques (prise 1 : 4), alors que
# la voix parle des trois métriques de la question (chiffre d'affaires, commandes, panier moyen)
api('PUT', f"/card/{ids['remises']}", {"archived": True})

# ---------- chronologie (« Hub events » dans l'original) ----------
EVENEMENTS = [
    ("Black Friday", "2026-11-27", "Remises sur tout le catalogue pendant le week-end.", "star"),
    ("Campagne de fin d'année", "2026-12-07", "Publicité en ligne pour les fêtes, jusqu'au 31 décembre.", "mail"),
    ("Nouvelle grille tarifaire", "2027-01-01", "Hausse des prix catalogue d'environ 45 % sur toutes les catégories.", "warning"),
    ("Soldes d'hiver", "2027-01-13", "Trois semaines de soldes sur une sélection de produits.", "cloud"),
]
if not ids.get('chronologie'):
    tl = api('POST', '/timeline', {"name": "Événements commerciaux", "description": "Opérations et changements de prix",
                                   "icon": "star", "collection_id": None, "default": False})
    ids['chronologie'] = tl['id']
    for nom, date, desc, icone in EVENEMENTS:
        api('POST', '/timeline-event', {"timeline_id": tl['id'], "name": nom, "description": desc,
                                        "timestamp": date + "T00:00:00Z", "time_matters": False,
                                        "timezone": "UTC", "icon": icone})
json.dump(ids, open(ids_path, 'w'))

# ---------- dimensions de chaque métrique (la Recherche ventile chaque métrique selon ses dimensions) ----------
# par défaut : les 9 colonnes de Commandes (identifiants, montants…) -> on garde la date et on ajoute catégorie, source, État
GARDER = ["Date de commande"]
AJOUTER = [("Produit", "Catégorie"), ("Client", "Source"), ("Client", "État")]
for cle in ('ca', 'commandes', 'panier'):
    mid = ids[cle]
    d = api('GET', f'/metric/{mid}/dimension?with-addable=true')
    a_retirer = [x['id'] for x in d['added'] if x['display_name'] not in GARDER and
                 (x['group']['display_name'], x['display_name']) not in AJOUTER]
    deja = {(x['group']['display_name'], x['display_name']) for x in d['added']}
    a_ajouter = []
    for g in d['addable']:
        for x in g['dimensions']:
            if (g['group']['display_name'], x['display_name']) in AJOUTER and \
               (g['group']['display_name'], x['display_name']) not in deja:
                a_ajouter.append({"id": x['id'], "display_name": x['display_name'], "mapping_target": x['mapping_target']})
    if a_ajouter: api('POST', f'/metric/{mid}/dimension/add', {"dimensions": a_ajouter})
    if a_retirer: api('POST', f'/metric/{mid}/dimension/remove', {"dimension_ids": a_retirer})
    print(cle, [(x['group']['display_name'], x['display_name']) for x in api('GET', f'/metric/{mid}/dimension')['added']])

# ---------- tableau de bord de l'introduction (« Pumpkin season ops » dans l'original) ----------
# indicateurs de janvier 2027 comparés à décembre, courbe hebdomadaire du chiffre d'affaires (le bond de janvier), anneau
PERIODE = ["between", ["field", F['CREATED_AT'], None], "2026-09-06", "2027-03-27"]   # semaines complètes
JUSQUA_JANVIER = ["between", ["field", F['CREATED_AT'], None], "2026-07-01", "2027-01-31"]
MOIS = ["field", F['CREATED_AT'], {"temporal-unit": "month"}]
SEMAINE = ["field", F['CREATED_AT'], {"temporal-unit": "week"}]
CATEGORIE = ["field", api('GET', f"/table/{T['PRODUCTS']}/query_metadata")['fields'] and
             next(f['id'] for f in api('GET', f"/table/{T['PRODUCTS']}/query_metadata")['fields'] if f['name'] == 'CATEGORY'),
             {"source-field": F['PRODUCT_ID']}]


def question(cle, nom, display, agg, breakout, filtre, viz):
    q = {"database": 1, "type": "query", "query": {"source-table": T['ORDERS'], "aggregation": [agg],
                                                   "breakout": breakout, "filter": filtre}}
    if ids.get(cle):   # mise à jour (idempotent)
        api('PUT', f"/card/{ids[cle]}", {"name": nom, "display": display, "visualization_settings": viz, "dataset_query": q})
        return ids[cle]
    c = api('POST', '/card', {"name": nom, "type": "question", "display": display, "visualization_settings": viz,
                              "dataset_query": q, "collection_id": None})
    ids[cle] = c['id']
    return c['id']


DOLLAR = {"column_settings": {'["name","sum"]': {"number_style": "currency", "currency": "USD", "decimals": 0}}}
DOLLAR2 = {"column_settings": {'["name","avg"]': {"number_style": "currency", "currency": "USD", "decimals": 2}}}
if True:
    q_ca = question('q_ca', "Chiffre d'affaires", 'smartscalar', ["sum", ["field", F['TOTAL'], None]], [MOIS], JUSQUA_JANVIER,
                    {**DOLLAR, "card.title": "Chiffre d'affaires"})
    q_cmd = question('q_cmd', "Commandes", 'smartscalar', ["count"], [MOIS], JUSQUA_JANVIER, {"card.title": "Commandes"})
    q_pan = question('q_pan', "Panier moyen", 'smartscalar', ["avg", ["field", F['SUBTOTAL'], None]], [MOIS], JUSQUA_JANVIER,
                     {**DOLLAR2, "card.title": "Panier moyen"})
    q_rem = question('q_rem', "Remises accordées", 'smartscalar', ["sum", ["field", F['DISCOUNT'], None]], [MOIS],
                     JUSQUA_JANVIER, {**DOLLAR, "card.title": "Remises accordées"})
    q_sem = question('q_sem', "Chiffre d'affaires par semaine", 'area', ["sum", ["field", F['TOTAL'], None]], [SEMAINE],
                     PERIODE, {**DOLLAR, "graph.dimensions": ["CREATED_AT"], "graph.metrics": ["sum"], "graph.x_axis.labels_enabled": False,
                               "graph.y_axis.labels_enabled": False, "series_settings": {"sum": {"color": "#EF8C8C"}}})
    q_cat = question('q_cat', "Chiffre d'affaires par catégorie", 'pie', ["sum", ["field", F['TOTAL'], None]], [CATEGORIE],
                     PERIODE, {**DOLLAR, "pie.show_legend": True})
if not ids.get('tableau'):
    d = api('POST', '/dashboard', {"name": "Suivi des ventes", "collection_id": None,
                                   "description": "Indicateurs de la boutique, de septembre 2026 à mars 2027", "width": "full"})
    cartes = []
    for i, (cid, col, row, sx, sy) in enumerate([(q_ca, 0, 0, 6, 3), (q_cmd, 6, 0, 6, 3), (q_pan, 12, 0, 6, 3),
                                                  (q_rem, 18, 0, 6, 3), (q_sem, 0, 3, 16, 10), (q_cat, 16, 3, 8, 10)]):
        cartes.append({"id": -(i + 1), "card_id": cid, "col": col, "row": row, "size_x": sx, "size_y": sy,
                       "parameter_mappings": [], "visualization_settings": {}})
    api('PUT', f"/dashboard/{d['id']}", {"dashcards": cartes})
    ids['tableau'] = d['id']
json.dump(ids, open(ids_path, 'w'))

# ---------- IA ----------
cle =os.environ.get('ANTHROPIC_KEY')
if cle:
    api('PUT', '/setting/llm-anthropic-api-key', {"value": cle})
    print('clé Anthropic transmise (non affichée)')
for k in ('llm-metabot-provider', 'llm-mini-model'):
    api('PUT', f'/setting/{k}', {"value": MODELE})
try: api('POST', '/search/re-init')
except Exception as e: print('réindexation :', e)
print('ok', json.dumps(ids), '| IA :', reglage('llm-metabot-provider'), reglage('llm-metabot-configured?'))
