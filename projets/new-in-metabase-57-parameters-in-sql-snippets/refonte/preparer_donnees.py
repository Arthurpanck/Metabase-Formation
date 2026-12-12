#!/usr/bin/env python3
"""Données de la refonte « Extraits SQL » (Avancé, rang final 08).

État de départ de chaque prise :
- aucune question SQL (les essais précédents sont supprimés) ;
- une question SQL enregistrée « Grosses commandes par catégorie », dont la condition est recopiée à la main
  (`WHERE ORDERS.TOTAL >= 100`) : la démo la remplace par l'extrait ;
- aucun extrait actif (les anciens sont archivés) : l'extrait « grosses commandes » est créé pendant la démo.

  python3 preparer_donnees.py --reset    # avant CHAQUE prise
Nécessite outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../../..'))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(RACINE, 'outils/metabase/session.txt'))).read().strip()

NOM_B = "Grosses commandes par catégorie"
SQL_B = ("SELECT PRODUCTS.CATEGORY, COUNT(*) AS COMMANDES\n"
         "FROM ORDERS\n"
         "JOIN PRODUCTS ON ORDERS.PRODUCT_ID = PRODUCTS.ID\n"
         "WHERE ORDERS.TOTAL >= 100\n"
         "GROUP BY PRODUCTS.CATEGORY\n"
         "ORDER BY PRODUCTS.CATEGORY")


def api(m, p, b=None):
    data = json.dumps(b).encode() if b is not None else None
    r = urllib.request.Request(base + '/api' + p, method=m, data=data, headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


FORMAT_FR = {"value": {"type/Number": {"number_separators": ", "},
                       "type/Temporal": {"date_style": "D MMMM, YYYY", "date_abbreviate": False, "time_style": "HH:mm"}}}
api('PUT', '/setting/custom-formatting', FORMAT_FR)
db = next(d for d in api('GET', '/database')['data'] if d.get('is_sample') or d['name'] == 'Sample Database')['id']
for c in api('GET', '/card?f=all'):
    if c.get('query_type') == 'native' or (c.get('dataset_query') or {}).get('type') == 'native' or 'native' in json.dumps(c.get('dataset_query') or {})[:400]:
        api('DELETE', f"/card/{c['id']}")
for s in api('GET', '/native-query-snippet'):
    if not s.get('archived'):
        api('PUT', f"/native-query-snippet/{s['id']}", {"archived": True, "name": f"{s['name']} (archivé {s['id']})"})
b = api('POST', '/card', {"name": NOM_B, "collection_id": None, "display": "table", "visualization_settings": {},
                          "dataset_query": {"database": db, "type": "native", "native": {"query": SQL_B, "template-tags": {}}}})
ids = {"db": db, "question_b": b['id']}
json.dump(ids, open(os.path.join(HERE, 'ids.json'), 'w'), indent=1)
print('reset ok' if '--reset' in sys.argv else 'ok', ids)
