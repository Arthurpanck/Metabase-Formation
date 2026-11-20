#!/usr/bin/env python3
"""Données propres à CETTE vidéo (047, paramètres dans les extraits SQL).

L'original part d'une question SQL enregistrée « Test question » (ici « Question test »), modifiée
(« Nouvelle question · Démarré depuis Question test ») : `SELECT category, SUM(price) FROM PRODUCTS`,
et d'un extrait de code (snippet) « categories and time » (ici « catégories et période ») qui contient deux variables :

    WHERE {{category_name}}
    GROUP BY category, {{time_grouping}}

La base d'exemple SQLite de la 0.65 suffit : le filtre de champ (Products → Category) et le regroupement temporel
(Products → Created At) y génèrent le SQL attendu (Doohickey + Semaine = 40 lignes, comme l'original).
Les noms de variables restent ceux du code de l'original (category_name, time_grouping).

  python3 preparer_donnees.py            # question + extrait -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : remet la question et l'extrait à l'identique
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(RACINE, 'outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')

NOM_QUESTION = "Question test"
SQL_QUESTION = "SELECT category, SUM(price) FROM PRODUCTS"
NOM_EXTRAIT = "catégories et période"
EXTRAIT = "WHERE {{category_name}}\nGROUP BY category, {{time_grouping}}"


def api(m, p, b=None):
    data = json.dumps(b).encode() if b is not None else None
    r = urllib.request.Request(base + '/api' + p, method=m, data=data, headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


db = next(d for d in api('GET', '/database')['data'] if d.get('is_sample') or d['name'] == 'Sample Database')['id']
# question de départ : supprimer toutes les questions SQL (les essais précédents peuvent en avoir enregistré)
for c in api('GET', '/card?f=all'):
    if c.get('query_type') == 'native' or (c.get('dataset_query') or {}).get('type') == 'native':
        api('DELETE', f"/card/{c['id']}")
q = api('POST', '/card', {"name": NOM_QUESTION, "collection_id": None, "display": "table", "visualization_settings": {},
                          "dataset_query": {"database": db, "type": "native", "native": {"query": SQL_QUESTION, "template-tags": {}}}})
# extraits : un seul, « catégories et période » ; les autres sont archivés (le panneau n'affiche que les actifs)
ext = None
for s in api('GET', '/native-query-snippet'):
    if s['name'] == NOM_EXTRAIT and ext is None:
        ext = api('PUT', f"/native-query-snippet/{s['id']}", {"content": EXTRAIT, "archived": False})
    elif not s.get('archived'):
        api('PUT', f"/native-query-snippet/{s['id']}", {"archived": True})
if ext is None:
    ext = api('POST', '/native-query-snippet', {"name": NOM_EXTRAIT, "content": EXTRAIT, "description": None, "collection_id": None})
ids = {"db": db, "question": q['id'], "extrait": ext['id']}
json.dump(ids, open(ids_path, 'w'), indent=1)
print('reset ok' if '--reset' in sys.argv else 'ok', ids)
