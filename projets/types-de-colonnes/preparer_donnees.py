#!/usr/bin/env python3
"""Données de « Les types de colonnes dans Metabase » (création originale).

Rien à créer : la vidéo filme la base d'exemple telle quelle. Mais une prise MODIFIE une métadonnée (scène « modifier » :
type sémantique de Orders.Total passé à « Devise » dans « Métadonnées des tables »). --reset la remet à « aucun type
sémantique » (état d'origine de la base d'exemple), et vérifie les autres types montrés dans la vidéo.

  python3 preparer_donnees.py --reset    # avant CHAQUE prise (et avant chaque --debug)
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(RACINE, 'outils/metabase/session.txt'))).read().strip()


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


db = next(d for d in api('GET', '/database')['data'] if d['name'] == 'Sample Database')
meta = api('GET', f"/database/{db['id']}/metadata")
champ = {(t['name'], f['name']): f for t in meta['tables'] for f in t['fields']}
# état attendu au début de la prise (base d'exemple d'origine)
ATTENDU = {('ORDERS', 'TOTAL'): None, ('ORDERS', 'DISCOUNT'): 'type/Discount', ('ORDERS', 'PRODUCT_ID'): 'type/FK',
           ('PEOPLE', 'EMAIL'): 'type/Email', ('PEOPLE', 'LONGITUDE'): 'type/Longitude', ('PEOPLE', 'STATE'): 'type/State',
           ('ACCOUNTS', 'EMAIL'): 'type/Email', ('ACCOUNTS', 'ACTIVE_SUBSCRIPTION'): None}
for (t, f), st in ATTENDU.items():
    c = champ[(t, f)]
    if c.get('semantic_type') != st:
        api('PUT', f"/field/{c['id']}", {"semantic_type": st})
        print(f'{t}.{f} : {c.get("semantic_type")} -> {st}')
# le type de données montré (Total = DOUBLE PRECISION, Active Subscription = booléen) ne change pas
assert champ[('ORDERS', 'TOTAL')]['base_type'] == 'type/Float'
assert champ[('ACCOUNTS', 'ACTIVE_SUBSCRIPTION')]['base_type'] == 'type/Boolean'
ids = {'db': db['id'], 'tables': {t['name']: t['id'] for t in meta['tables']},
       'total': champ[('ORDERS', 'TOTAL')]['id']}
json.dump(ids, open(os.path.join(HERE, 'ids.json'), 'w'), indent=1)
print('prêt', ids)
