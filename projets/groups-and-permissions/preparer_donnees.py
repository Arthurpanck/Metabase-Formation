#!/usr/bin/env python3
"""Données de « Groupes et autorisations dans Metabase » (création originale, pas de vidéo d'origine).

État de départ voulu (le même avant CHAQUE prise) :
  - une petite équipe déjà présente : « Léa Martin » (groupe « Finance »), « Hugo Bernard » ; le compte technique
    de l'API (demo@example.com) s'affiche « Équipe Data » ;
  - groupes : Administrateurs, Tous les utilisateurs, Finance ; **pas** de groupe « Ventes » (la vidéo le crée) ;
  - personne nommée « Camille Durand » active (la vidéo l'invite) : l'ancienne est renommée puis désactivée
    (Metabase ne supprime pas les comptes ; l'e-mail doit rester libre) ; anciens comptes de prise désactivés ;
  - autorisations par défaut : « Tous les utilisateurs » = « Constructeur de requêtes et natif » sur Sample Database,
    « Gérer » sur « Nos analyses » et toutes ses collections ;
  - collections « Rapports de direction » (2 questions), « Équipe Ventes » (2 questions), « Finance » (1 question) ;
    collection d'exemple « Examples » à la corbeille (bruit en anglais) ;
  - nombres au format français ; « URL du site » = l'instance (liens d'invitation) ;
  - e-mail (SMTP factice de configurer_metabase.py) conservé : l'invitation part par e-mail.

  python3 preparer_donnees.py            # une fois (idempotent) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : défait ce que la prise précédente a créé
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, sys, time, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
cfg = json.load(open(os.path.join(HERE, 'config.json')))
CAMILLE = cfg['demo']['camille_email']
PREFIXE_PRISE = cfg.get('utilisateur', {}).get('email_prefixe', 'metabot')


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


def champs(table_id):
    md = api('GET', f'/table/{table_id}/query_metadata')
    return {f['name']: f['id'] for f in md['fields']}


def tables():
    return {t['name']: t['id'] for t in api('GET', '/table') if t['db_id'] == 1}


def utilisateurs():
    return api('GET', '/user?include_deactivated=true')['data']


def utilisateur(prenom, nom, email, groupes=()):
    """crée (ou réactive) un collègue déjà présent dans l'équipe"""
    u = next((x for x in utilisateurs() if x['email'] == email), None)
    if u is None:
        u = api('POST', '/user', {"first_name": prenom, "last_name": nom, "email": email})
    elif not u['is_active']:
        api('PUT', f"/user/{u['id']}/reactivate")
    gids = [1] + list(groupes)
    api('PUT', f"/user/{u['id']}", {"first_name": prenom, "last_name": nom,
                                     "user_group_memberships": [{"id": g} for g in gids]})
    return u['id']


def groupe(nom):
    g = next((x for x in api('GET', '/permissions/group') if x['name'] == nom), None)
    return g['id'] if g else api('POST', '/permissions/group', {"name": nom})['id']


def collection(nom, couleur=None):
    c = next((x for x in api('GET', '/collection') if x.get('name') == nom and not x.get('personal_owner_id')
              and x.get('id') != 'root'), None)
    return c['id'] if c else api('POST', '/collection', {"name": nom, "parent_id": None})['id']


def question(nom, coll, requete, display, viz=None):
    for c in api('GET', '/card?f=all'):
        if c['name'] == nom and c.get('collection_id') == coll:
            return c['id']
    return api('POST', '/card', {"name": nom, "collection_id": coll, "display": display, "visualization_settings": viz or {},
                                 "dataset_query": {"database": 1, "type": "query", "query": requete}})['id']


def nettoyer():
    """défait la prise précédente : groupe « Ventes », compte de Camille, comptes de prise, autorisations"""
    n = 0
    for g in api('GET', '/permissions/group'):
        if g['name'] == 'Ventes':
            api('DELETE', f"/permissions/group/{g['id']}"); n += 1
    for u in utilisateurs():
        if u['email'] == CAMILLE or (u['email'].startswith(PREFIXE_PRISE) and u['email'].endswith('@example.com') and not u['email'].startswith('ancienne.')):
            if u['is_active'] or u['email'] == CAMILLE or u['email'] == f'{PREFIXE_PRISE}@example.com':   # libère l'adresse
                api('PUT', f"/user/{u['id']}", {"email": f"ancienne.{u['id']}.{int(time.time())}@archive.example.com"})
            if u['is_active']:
                api('DELETE', f"/user/{u['id']}")
            n += 1
    # autorisations de données : défaut de Metabase pour « Tous les utilisateurs » (1) et « Finance »
    fin = groupe('Finance')
    g = api('GET', '/permissions/graph')
    g['groups'] = {"1": {"1": {"view-data": "unrestricted", "create-queries": "query-builder-and-native",
                               "download": {"schemas": "full"}}},
                   str(fin): {"1": {"view-data": "unrestricted", "create-queries": "query-builder-and-native",
                                    "download": {"schemas": "full"}}}}
    api('PUT', '/permissions/graph', g)
    # collections : « Gérer » partout pour Tous les utilisateurs, « Gérer » pour Finance (état d'une instance neuve)
    cg = api('GET', '/collection/graph')
    colls = ['root'] + [c['id'] for c in api('GET', '/collection') if c.get('id') != 'root'
                        and not c.get('personal_owner_id') and not c.get('archived')]
    cg['groups'] = {"1": {str(c): "write" for c in colls}, str(fin): {str(c): "write" for c in colls}}
    api('PUT', '/collection/graph', cg)
    return n


api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "}}})
api('PUT', '/setting/site-url', {"value": base})
# compte technique de l'API (créé par configurer_metabase.py) : nom neutre dans la liste « Personnes »
api('PUT', '/user/1', {"first_name": "Équipe", "last_name": "Data"})
fin = groupe('Finance')
utilisateur('Léa', 'Martin', 'lea.martin@example.com', [fin])
utilisateur('Hugo', 'Bernard', 'hugo.bernard@example.com')
for c in api('GET', '/collection'):
    if c.get('name') in ('Examples', 'Exemples') and not c.get('archived'):
        api('PUT', f"/collection/{c['id']}", {"archived": True})
T = tables(); o = champs(T['ORDERS']); pr = champs(T['PRODUCTS']); pe = champs(T['PEOPLE'])
ids = {}
ids['rapports'] = collection('Rapports de direction')
ids['ventes'] = collection('Équipe Ventes')
ids['finance'] = collection('Finance')
mois = ["field", o['CREATED_AT'], {"temporal-unit": "month"}]
cat = ["field", pr['CATEGORY'], {"source-field": o['PRODUCT_ID']}]
src = ["field", pe['SOURCE'], {"source-field": o['USER_ID']}]
question("Chiffre d'affaires par mois", ids['rapports'], {"source-table": T['ORDERS'], "aggregation": [["sum", ["field", o['TOTAL'], None]]],
         "breakout": [mois]}, "line")
question("Commandes par catégorie", ids['rapports'], {"source-table": T['ORDERS'], "aggregation": [["count"]], "breakout": [cat]}, "bar")
question("Commandes par canal d'acquisition", ids['ventes'], {"source-table": T['ORDERS'], "aggregation": [["count"]], "breakout": [src]}, "bar")
question("Meilleurs produits", ids['ventes'], {"source-table": T['ORDERS'], "aggregation": [["sum", ["field", o['TOTAL'], None]]],
         "breakout": [["field", pr['TITLE'], {"source-field": o['PRODUCT_ID']}]],
         "order-by": [["desc", ["aggregation", 0]]], "limit": 10}, "row")
question("Taxes par trimestre", ids['finance'], {"source-table": T['ORDERS'], "aggregation": [["sum", ["field", o['TAX'], None]]],
         "breakout": [["field", o['CREATED_AT'], {"temporal-unit": "quarter"}]]}, "bar")
print('nettoyés :', nettoyer())
if '--reset' in sys.argv:
    print('reset ok'); sys.exit()
json.dump(ids, open(os.path.join(HERE, 'ids.json'), 'w'))
print('ok', ids)
