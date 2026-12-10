#!/usr/bin/env python3
"""Données de « Ranger et partager son travail dans Metabase » (création originale, point de vue d'un utilisateur).

État de départ (le même avant CHAQUE prise) :
  - groupes « Ventes » (Camille, Samir) et « Finance » (Léa) ; le compte de prise (nouvel_utilisateur.py) est
    « Camille Durand », NON administrateur, membre de « Ventes » ;
  - collections : « Rapports de direction » (Ventes : Voir), « Équipe Ventes » (Ventes : Gérer), « Finance »
    (Ventes : Aucun accès) ; « Tous les utilisateurs » : Aucun accès partout (racine comprise) ;
  - « Équipe Ventes » : tableau de bord « Suivi des ventes » (2 questions enregistrées dedans), question
    « Commandes par canal », modèle « Commandes détaillées » ;
  - « Rapports de direction » : tableau de bord « Point mensuel » : une question enregistrée dedans + « Taxes par
    trimestre », rangée dans « Finance » -> carte verrouillée pour Camille ;
  - noms de colonnes en français, nombres au format français.

  python3 preparer_donnees.py            # une fois (idempotent) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : remet les objets, vide la collection perso des comptes de prise
"""
import json, os, sys, time, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
cfg = json.load(open(os.path.join(HERE, 'config.json')))
PREFIXE = cfg['utilisateur']['email_prefixe']


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


def groupe(nom):
    g = next((x for x in api('GET', '/permissions/group') if x['name'] == nom), None)
    return g['id'] if g else api('POST', '/permissions/group', {"name": nom})['id']


def utilisateurs():
    return api('GET', '/user?include_deactivated=true')['data']


def utilisateur(prenom, nom, email, groupes=()):
    u = next((x for x in utilisateurs() if x['email'] == email), None)
    if u is None:
        u = api('POST', '/user', {"first_name": prenom, "last_name": nom, "email": email})
    elif not u['is_active']:
        api('PUT', f"/user/{u['id']}/reactivate")
    api('PUT', f"/user/{u['id']}", {"first_name": prenom, "last_name": nom,
                                     "user_group_memberships": [{"id": g} for g in [1] + list(groupes)]})
    return u['id']


def collection(nom):
    c = next((x for x in api('GET', '/collection') if x.get('name') == nom and not x.get('personal_owner_id')
              and x.get('id') != 'root'), None)
    if c and c.get('archived'): api('PUT', f"/collection/{c['id']}", {"archived": False})
    return c['id'] if c else api('POST', '/collection', {"name": nom, "parent_id": None})['id']


T = {t['name']: t['id'] for t in api('GET', '/table') if t['db_id'] == 1}
def champs(t): return {f['name']: f['id'] for f in api('GET', f'/table/{T[t]}/query_metadata')['fields']}
O, PR, PE = champs('ORDERS'), champs('PRODUCTS'), champs('PEOPLE')
NOMS = {('ORDERS', 'CREATED_AT'): "Date de commande", ('ORDERS', 'TOTAL'): "Total", ('ORDERS', 'TAX'): "Taxe",
        ('ORDERS', 'SUBTOTAL'): "Sous-total", ('ORDERS', 'DISCOUNT'): "Remise", ('ORDERS', 'QUANTITY'): "Quantité",
        ('ORDERS', 'PRODUCT_ID'): "Produit", ('ORDERS', 'USER_ID'): "Client",
        ('PRODUCTS', 'CATEGORY'): "Catégorie", ('PRODUCTS', 'TITLE'): "Titre", ('PRODUCTS', 'VENDOR'): "Fournisseur",
        ('PRODUCTS', 'PRICE'): "Prix", ('PRODUCTS', 'RATING'): "Note", ('PEOPLE', 'SOURCE'): "Source",
        ('PEOPLE', 'CITY'): "Ville", ('PEOPLE', 'STATE'): "État", ('PEOPLE', 'NAME'): "Nom"}
TAB = {'ORDERS': O, 'PRODUCTS': PR, 'PEOPLE': PE}
TABLES_FR = {'ORDERS': "Commandes", 'PRODUCTS': "Produits", 'PEOPLE': "Clients", 'REVIEWS': "Avis",
             'ACCOUNTS': "Comptes", 'ANALYTIC_EVENTS': "Événements", 'FEEDBACK': "Retours", 'INVOICES': "Factures"}


def q(src, **k): return {"database": 1, "type": "query", "query": {"source-table": T[src], **k}}
def f(fid, **o): return ["field", fid, o or None]
def fk(fid, via): return ["field", fid, {"source-field": via}]


CARTES = {   # clé: (nom, collection, dans_tableau_de_bord, display, requête, réglages)
    'ca_mois': ("Chiffre d'affaires par mois", 'ventes', 'suivi', "line",
                q('ORDERS', aggregation=[["sum", f(O['TOTAL'])]], breakout=[f(O['CREATED_AT'], **{"temporal-unit": "month"})]),
                {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["sum"]}),
    'cat': ("Commandes par catégorie", 'ventes', 'suivi', "bar",
            q('ORDERS', aggregation=[["count"]], breakout=[fk(PR['CATEGORY'], O['PRODUCT_ID'])]),
            {"graph.dimensions": ["CATEGORY"], "graph.metrics": ["count"]}),
    'canal': ("Commandes par canal", 'ventes', None, "bar",
              q('ORDERS', aggregation=[["count"]], breakout=[fk(PE['SOURCE'], O['USER_ID'])]),
              {"graph.dimensions": ["SOURCE"], "graph.metrics": ["count"]}),
    'ca_trim': ("Chiffre d'affaires par trimestre", 'rapports', 'point', "bar",
                q('ORDERS', aggregation=[["sum", f(O['TOTAL'])]], breakout=[f(O['CREATED_AT'], **{"temporal-unit": "quarter"})]),
                {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["sum"]}),
    'taxes': ("Taxes par trimestre", 'finance', None, "bar",
              q('ORDERS', aggregation=[["sum", f(O['TAX'])]], breakout=[f(O['CREATED_AT'], **{"temporal-unit": "quarter"})]),
              {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["sum"]}),
}
MODELE = ("Commandes détaillées", 'ventes', q('ORDERS'))


def tableau(nom, coll):
    for d in api('GET', '/search?models=dashboard&q=' + urllib.parse.quote(nom))['data']:
        if d['name'] == nom and d.get('collection', {}).get('id') == coll:
            return d['id']
    return api('POST', '/dashboard', {"name": nom, "collection_id": coll})['id']


import urllib.parse


def remettre(ids):
    api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "},
                                                         "type/Temporal": {"date_style": "MMMM, YYYY", "date_abbreviate": False}}})
    for (t, c), nom in NOMS.items():
        api('PUT', f"/field/{TAB[t][c]}", {"display_name": nom})
    for t, nom in TABLES_FR.items():
        if t in T: api('PUT', f"/table/{T[t]}", {"display_name": nom})
    C = {'ventes': ids['ventes'], 'rapports': ids['rapports'], 'finance': ids['finance']}
    for k, (nom, coll, dash, disp, req, viz) in CARTES.items():
        body = {"name": nom, "display": disp, "dataset_query": req, "visualization_settings": viz, "archived": False,
                "collection_id": C[coll], "description": None}
        if dash: body["dashboard_id"] = ids[dash]
        api('PUT', f"/card/{ids['cartes'][k]}", body)
    api('PUT', f"/card/{ids['modele']}", {"name": MODELE[0], "type": "model", "collection_id": C['ventes'],
                                          "dataset_query": MODELE[2], "archived": False})
    def dc(i, k, row, col, sx=12, sy=6):
        return {"id": i, "card_id": ids['cartes'][k], "row": row, "col": col, "size_x": sx, "size_y": sy,
                "parameter_mappings": [], "series": [], "visualization_settings": {}}
    for d, nom, coll, cartes in (('suivi', "Suivi des ventes", 'ventes', [dc(-1, 'ca_mois', 0, 0), dc(-2, 'cat', 0, 12)]),
                                 ('point', "Point mensuel", 'rapports', [dc(-1, 'ca_trim', 0, 0), dc(-2, 'taxes', 0, 12)])):
        api('PUT', f"/dashboard/{ids[d]}", {"dashcards": [], "parameters": []})
        api('PUT', f"/dashboard/{ids[d]}", {"name": nom, "collection_id": C[coll], "dashcards": cartes, "parameters": [],
                                           "width": "full", "archived": False, "description": None})
    # questions créées par une prise précédente (déplacées dans « Équipe Ventes » ou son tableau de bord) : corbeille
    connus = set(ids['cartes'].values()) | {ids['modele']}
    for c in api('GET', '/card?f=all'):
        if c['id'] not in connus and not c.get('archived') and c.get('collection_id') in (C['ventes'], C['rapports'], C['finance']):
            api('PUT', f"/card/{c['id']}", {"archived": True})
    # comptes de prise précédents : désactivés (leurs collections personnelles disparaissent de la vue de Camille)
    for u in utilisateurs():
        if u['email'].startswith(PREFIXE) and u['is_active']:
            api('DELETE', f"/user/{u['id']}")
    # autorisations de collection
    ven, fin = groupe('Ventes'), groupe('Finance')
    cg = api('GET', '/collection/graph')
    colls = ['root'] + [c['id'] for c in api('GET', '/collection') if c.get('id') != 'root'
                        and not c.get('personal_owner_id') and not c.get('archived')]
    tous = {str(c): "none" for c in colls}
    v = dict(tous); v.update({str(ids['rapports']): "read", str(ids['ventes']): "write"})
    fi = dict(tous); fi.update({str(ids['rapports']): "read", str(ids['finance']): "write"})
    cg['groups'] = {"1": tous, str(ven): v, str(fin): fi}
    api('PUT', '/collection/graph', cg)


ven, fin = groupe('Ventes'), groupe('Finance')
utilisateur('Samir', 'Haddad', 'samir.haddad@example.com', [ven])
utilisateur('Léa', 'Martin', 'lea.martin@example.com', [fin])
api('PUT', '/user/1', {"first_name": "Équipe", "last_name": "Data"})
for c in api('GET', '/collection'):
    if c.get('name') in ('Examples', 'Exemples') and not c.get('archived'):
        api('PUT', f"/collection/{c['id']}", {"archived": True})
ids_path = os.path.join(HERE, 'ids.json')
if os.path.exists(ids_path):
    ids = json.load(open(ids_path))
else:
    ids = {'rapports': collection('Rapports de direction'), 'ventes': collection('Équipe Ventes'),
           'finance': collection('Finance'), 'cartes': {}}
    ids['suivi'] = tableau("Suivi des ventes", ids['ventes'])
    ids['point'] = tableau("Point mensuel", ids['rapports'])
    C = {'ventes': ids['ventes'], 'rapports': ids['rapports'], 'finance': ids['finance']}
    for k, (nom, coll, dash, disp, req, viz) in CARTES.items():
        body = {"name": nom, "display": disp, "dataset_query": req, "visualization_settings": viz, "collection_id": C[coll]}
        if dash: body["dashboard_id"] = ids[dash]
        ids['cartes'][k] = api('POST', '/card', body)['id']
    ids['modele'] = api('POST', '/card', {"name": MODELE[0], "type": "model", "display": "table", "collection_id": C['ventes'],
                                          "dataset_query": MODELE[2], "visualization_settings": {}})['id']
    json.dump(ids, open(ids_path, 'w'), indent=1)
remettre(ids)
try: api('POST', '/search/force-reindex')
except Exception as e: print('reindex', e)
print('reset ok' if '--reset' in sys.argv else 'ok', json.dumps(ids))
