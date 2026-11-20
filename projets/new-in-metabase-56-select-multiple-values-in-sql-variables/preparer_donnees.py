#!/usr/bin/env python3
"""Données propres à CETTE vidéo (045, plusieurs valeurs dans une variable SQL).

L'original travaille sur une question SQL NON enregistrée (« New question ») de la base d'exemple :
  SELECT * FROM PRODUCTS WHERE CATEGORY = {{CATEGORY}}   puis   … CATEGORY IN ({{CATEGORY}})
En 0.65 la base d'exemple est en SQLite : ce SQL s'y exécute tel quel (noms de colonnes en majuscules, comme l'original),
pas besoin de PostgreSQL. Aucun objet n'existe au départ : rien à créer.

  python3 preparer_donnees.py            # contrôle que la requête de l'original passe -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions éventuellement enregistrées
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


db = next(d for d in api('GET', '/database')['data'] if d.get('is_sample'))
for c in api('GET', '/card?f=all'):
    if not c.get('archived'):
        api('DELETE', f"/card/{c['id']}")
if '--reset' in sys.argv:
    print('reset ok'); sys.exit()

# contrôle : la requête finale de l'original, deux valeurs
tag = {"category": {"id": "c1", "name": "category", "display-name": "Category", "type": "text"}}
r = api('POST', '/dataset', {"database": db['id'], "type": "native",
        "native": {"query": "SELECT * FROM PRODUCTS WHERE CATEGORY IN ({{category}})", "template-tags": tag},
        "parameters": [{"type": "category", "target": ["variable", ["template-tag", "category"]], "value": ["Widget", "Gizmo"]}]})
print('Widget + Gizmo :', r['row_count'], 'lignes')
json.dump({"db": db['id']}, open(ids_path, 'w'))
print('ok', db['id'])
