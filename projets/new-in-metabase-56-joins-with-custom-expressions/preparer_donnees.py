#!/usr/bin/env python3
"""Données propres à CETTE vidéo (048, jointures avec des expressions personnalisées).

L'original part de l'accueil et construit une question non enregistrée (Accounts ⟕ People sur
concat([First Name], " ", [Last Name]) = People.Name) : aucun objet à créer à l'avance.
La base d'exemple 0.65.6.2 (SQLite) accepte cette jointure (vérifié par l'API : 2 000 lignes, toutes appariées).

  python3 preparer_donnees.py            # vérifie la base et les champs -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions qu'une prise aurait enregistrées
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


if '--reset' in sys.argv:
    for c in api('GET', '/card?f=mine'):
        if 'Accounts' in c['name'] and 'People' in c['name']:
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

db = next(d for d in api('GET', '/database')['data'] if d.get('is_sample'))
meta = api('GET', f"/database/{db['id']}/metadata")
T = {t['name']: t for t in meta['tables']}
F = lambda t, f: next(x['id'] for x in T[t]['fields'] if x['name'] == f)
ids = {'db': db['id'], 'accounts': T['ACCOUNTS']['id'], 'people': T['PEOPLE']['id'],
       'first_name': F('ACCOUNTS', 'FIRST_NAME'), 'last_name': F('ACCOUNTS', 'LAST_NAME'), 'people_name': F('PEOPLE', 'NAME')}
q = {"database": ids['db'], "type": "query", "query": {"source-table": ids['accounts'], "limit": 5, "joins": [{
    "source-table": ids['people'], "alias": "People", "fields": "all", "strategy": "left-join",
    "condition": ["=", ["concat", ["field", ids['first_name'], None], " ", ["field", ids['last_name'], None]],
                  ["field", ids['people_name'], {"join-alias": "People"}]]}]}}
r = api('POST', '/dataset', q)
assert 'error' not in r, r.get('error')
print('jointure ok :', [row[2:4] for row in r['data']['rows'][:3]])
json.dump(ids, open(ids_path, 'w'), indent=1)
print(ids)
