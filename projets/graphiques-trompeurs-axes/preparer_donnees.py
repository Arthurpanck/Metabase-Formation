#!/usr/bin/env python3
"""Données de la refonte « Graphiques trompeurs » (passage dans l'interface réelle : second axe Y, aspect des séries).
Crée la question « Commandes et chiffre d'affaires par mois » (Orders, nombre de lignes + somme de Total par mois de
Created At, sur 2027, courbes) dans « Nos analyses » ; la visualisation part des réglages par défaut (Metabase place
automatiquement la somme sur un second axe Y, à droite).
  python3 preparer_donnees.py            # crée la question -> ids.json
  python3 preparer_donnees.py --reset    # supprime les questions « Commandes et chiffre d'affaires… » puis recrée
Nécessite ../../outils/metabase/session.txt."""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
NOM = "Commandes et chiffre d'affaires par mois"
for c in api('GET', '/card'):
    if c['name'].startswith("Commandes et chiffre d'affaires"):
        api('DELETE', f"/card/{c['id']}")
q = {'source-table': 2,
     'aggregation': [['count'], ['sum', ['field', 5, None]]],
     'breakout': [['field', 13, {'temporal-unit': 'month'}]],
     'filter': ['between', ['field', 13, None], '2027-01-01', '2027-12-31']}
card = api('POST', '/card', {'name': NOM, 'display': 'line', 'visualization_settings': {},
                             'dataset_query': {'database': 1, 'type': 'query', 'query': q}, 'collection_id': None})
json.dump({'question': card['id']}, open(os.path.join(HERE, 'ids.json'), 'w'))
print('ok', card['id'])
