#!/usr/bin/env python3
"""Données de « Métadonnées d'un modèle Metabase » (création originale, Metabase 0.65.9.3, édition libre).

État de départ voulu (avant CHAQUE prise) :
  - collection « Ventes » contenant le modèle SQL « Comptes clients », SANS aucune métadonnée de colonne
    (noms bruts acct_id, cust_seg_cd, rev_tot, crm_url : ce que la vidéo renseigne) ;
  - nombres au format français, dates en toutes lettres ;
  - contenus créés par l'administrateur de configurer_metabase.py signés du nom du compte filmé (pas de « Metabot Demo »).

  python3 preparer_donnees.py            # une fois -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : le modèle est recréé à neuf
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


SQL = """SELECT a.ID AS acct_id,
  UPPER(SUBSTR(a.PLAN, 1, 3)) AS cust_seg_cd,
  (SELECT SUM(i.PAYMENT) FROM INVOICES i WHERE i.ACCOUNT_ID = a.ID) AS rev_tot,
  'https://crm.exemple.fr/comptes/' || a.ID AS crm_url
FROM ACCOUNTS a
ORDER BY a.ID"""
FORMAT_FR = {"value": {"type/Number": {"number_separators": ", "},
                       "type/Temporal": {"date_style": "D MMMM, YYYY", "date_abbreviate": False, "time_style": "HH:mm"}}}
cfg = json.load(open(os.path.join(HERE, 'config.json')))

api('PUT', '/setting/custom-formatting', FORMAT_FR)
# auteur affiché sous les titres : le compte administrateur prend le nom du compte filmé
moi = api('GET', '/user/current')
u = cfg.get('utilisateur', {})
api('PUT', f"/user/{moi['id']}", {"first_name": u.get('prenom', 'Camille'), "last_name": u.get('nom', 'Martin')})

col = next((c for c in api('GET', '/collection') if c.get('name') == 'Ventes' and not c.get('archived')), None)
if not col:
    col = api('POST', '/collection', {"name": "Ventes", "parent_id": None})
# tout ce que contient « Ventes » (modèle des prises précédentes, sondes) est supprimé, puis le modèle est recréé
for it in api('GET', f"/collection/{col['id']}/items")['data']:
    if it['model'] in ('card', 'dataset', 'metric'):
        api('DELETE', f"/card/{it['id']}")
m = api('POST', '/card', {"name": "Comptes clients", "type": "model", "collection_id": col['id'], "display": "table",
                          "description": "Comptes clients exportés du CRM, avec le chiffre d'affaires facturé.",
                          "visualization_settings": {},
                          "dataset_query": {"database": 1, "type": "native", "native": {"query": SQL}}})
api('POST', f"/card/{m['id']}/query", {})
json.dump({"collection": col['id'], "modele": m['id']}, open(os.path.join(HERE, 'ids.json'), 'w'))
print('modèle', m['id'], 'collection', col['id'], 'ok')
