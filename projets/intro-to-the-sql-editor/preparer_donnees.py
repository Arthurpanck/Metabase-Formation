#!/usr/bin/env python3
"""Données de « L'éditeur SQL de Metabase » (création originale, pas de vidéo d'origine).

La démo part d'une instance neuve : accueil -> Nouveau -> Requête SQL sur la base d'exemple (SQLite en 0.65 ; la requête
de la démo est du SQL standard, testée par /api/dataset). Il faut seulement :
  - les nombres et les dates au format français (« 2 257,76 », « 11 février 2028 ») ;
  - une collection « Ventes » où la question est enregistrée à la fin ;
  - la collection « Examples » archivée (elle encombrerait le choix de la collection).

  python3 preparer_donnees.py            # réglages + collection (une fois, Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions et comptes créés par les prises
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE). MB_BASE / MB_IDS pour une instance de travail.
"""
import json, os, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.environ.get('MB_IDS', os.path.join(HERE, 'ids.json'))
COLLECTION = 'Ventes'


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:400]}')


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card'):
        if c['id'] not in ids['cartes_gardees']:
            api('DELETE', f"/card/{c['id']}")
    # comptes neufs des prises précédentes (nouvel_utilisateur.py) : supprimés (PIÈGES v54)
    for u in api('GET', '/user?status=all')['data']:
        if u['email'].startswith('metabot') and u['email'].endswith('@example.com'):
            api('DELETE', f"/user/{u['id']}")
    print('reset ok'); sys.exit()

# Format français : nombres « 2 257,76 », dates « 11 février 2028 », heures 24 h
api('PUT', '/setting/custom-formatting', {"value": {
    "type/Temporal": {"date_style": "D MMMM, YYYY", "date_abbreviate": False, "time_style": "HH:mm"},
    "type/Number": {"number_separators": ", "}}})
for c in api('GET', '/collection'):
    if c.get('name') == 'Examples' and not c.get('archived'):
        api('PUT', f"/collection/{c['id']}", {"archived": True})
col = next((c for c in api('GET', '/collection') if c.get('name') == COLLECTION and not c.get('archived')), None)
if not col:
    col = api('POST', '/collection', {"name": COLLECTION, "color": "#509EE3", "parent_id": None})
ids = {'collection': col['id'], 'cartes_gardees': [c['id'] for c in api('GET', '/card')]}
json.dump(ids, open(ids_path, 'w'), indent=1)
print('ok', json.dumps(ids))
