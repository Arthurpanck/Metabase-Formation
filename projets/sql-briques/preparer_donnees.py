#!/usr/bin/env python3
"""Données de « Les briques du SQL dans Metabase » (Avancé 03, création, Metabase 0.65.9.4).

Base d'exemple d'origine (SQLite, noms anglais en majuscules : ORDERS, PRODUCTS, REVIEWS), comme l'Éditeur SQL (Avancé 02).
État de départ voulu :
  - nombres au format français (1 234,56) ;
  - une question de l'éditeur graphique « Commandes par taille » (Orders, colonne personnalisée Taille = case(...),
    filtre Discount vide, Résumer Nombre de lignes par Taille) pour le pont « Afficher le SQL » ;
  - aucune question créée pendant la prise (on n'enregistre rien).

  python3 preparer_donnees.py            # une fois -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise (recrée la question à l'identique)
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


FORMAT_FR = {"value": {"type/Number": {"number_separators": ", "}}}
NOM_Q = 'Commandes par taille'

db = next(d for d in api('GET', '/database')['data'] if d['name'] == 'Sample Database')
meta = api('GET', f"/database/{db['id']}/metadata")
tab = {t['name']: t for t in meta['tables']}
champ = lambda t, c: next(f['id'] for f in tab[t]['fields'] if f['name'] == c)
ORD, TOTAL, DISCOUNT = tab['ORDERS']['id'], champ('ORDERS', 'TOTAL'), champ('ORDERS', 'DISCOUNT')

api('PUT', '/setting/custom-formatting', FORMAT_FR)

# questions créées pendant les sondes ou une prise précédente
for c in api('GET', '/card?f=all'):
    if c['name'] == NOM_Q or c['name'].startswith('Sonde'):
        api('DELETE', f"/card/{c['id']}")

f_total = ['field', TOTAL, None]
q = api('POST', '/card', {
    'name': NOM_Q, 'display': 'table', 'visualization_settings': {}, 'collection_id': None,
    'dataset_query': {'database': db['id'], 'type': 'query', 'query': {
        'source-table': ORD,
        'expressions': {'Taille': ['case', [[['>=', f_total, 100], 'Grande'], [['>=', f_total, 50], 'Moyenne']], {'default': 'Petite'}]},
        'filter': ['is-null', ['field', DISCOUNT, None]],
        'aggregation': [['count']],
        'breakout': [['expression', 'Taille']],
    }}})
ids = {'db': db['id'], 'q_taille': q['id']}
json.dump(ids, open(os.path.join(HERE, 'ids.json'), 'w'), indent=1)
print('prêt', ids)
