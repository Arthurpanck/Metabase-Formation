#!/usr/bin/env python3
"""Recherche (partie 1) : crée par l'API les objets qui servent à tester les méthodes A, C, D dans un vrai Metabase FR.
  A : « CA par mois et par catégorie » (2 regroupements) + « Clients par mois » sur un tableau de bord -> Visualiser autrement
  C : une seule question : 4 SumIf (un par catégorie) + Nombre de valeurs distinctes de User ID, regroupée par mois
  D : SQL (UNION ALL, total injecté comme fausse catégorie), la méthode de l'utilisateur
Écrit recherche/ids.json. Collection « Recherche combiner » (supprimée puis recréée) ; --supprimer : nettoyage seul,
à lancer avant une prise (sinon ces questions encombrent « Ajouter plus de données »)."""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.path.join(HERE, '../../../outils/metabase/session.txt')).read().strip()
def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
# nettoyage des essais précédents (collections « Recherche combiner », archivées ou non) : questions et tableaux de bord
# supprimés pour de bon, sinon ils restent proposés dans « Ajouter plus de données » du visualiseur
anciennes = [c['id'] for c in api('GET', '/collection?archived=true') + api('GET', '/collection')
             if c.get('name') == 'Recherche combiner' and isinstance(c.get('id'), int)]
for c in api('GET', '/card?f=archived') + api('GET', '/card'):
    if c.get('collection_id') in anciennes: api('DELETE', f"/card/{c['id']}")
for d in api('GET', '/dashboard?f=archived') + api('GET', '/dashboard'):
    if d.get('collection_id') in anciennes: api('DELETE', f"/dashboard/{d['id']}")
for c in anciennes:
    api('PUT', f"/collection/{c}", {'archived': True})
try: api('POST', '/search/re-init')   # l'index de recherche garde les questions supprimées (PIEGES v60)
except Exception as e: print('re-init', e)
if '--supprimer' in sys.argv:
    print('objets de recherche supprimés'); sys.exit()
col = api('POST', '/collection', {'name': 'Recherche combiner', 'color': '#509EE3'})['id']
MOIS = ['field', 13, {'temporal-unit': 'month'}]
CAT = ['field', 18, {'source-field': 14}]
F2026 = ['between', ['field', 13, None], '2026-01-01', '2026-12-31']
def carte(nom, q, display, viz=None, native=None):
    dq = {'database': 1, 'type': 'native', 'native': {'query': native}} if native else {'database': 1, 'type': 'query', 'query': q}
    return api('POST', '/card', {'name': nom, 'display': display, 'visualization_settings': viz or {},
                                 'dataset_query': dq, 'collection_id': col})['id']
ids = {'collection': col}
ids['ca_mois_cat'] = carte("Chiffre d'affaires par mois et par catégorie",
    {'source-table': 2, 'aggregation': [['sum', ['field', 5, None]]], 'breakout': [MOIS, CAT], 'filter': F2026},
    'bar', {'stackable.stack_type': 'stacked'})
ids['clients_mois'] = carte('Clients par mois',
    {'source-table': 2, 'aggregation': [['distinct', ['field', 11, None]]], 'breakout': [MOIS], 'filter': F2026}, 'line')
ids['clients_semaine'] = carte('Clients par semaine',   # granularité différente : test de compatibilité du visualiseur
    {'source-table': 2, 'aggregation': [['distinct', ['field', 11, None]]], 'breakout': [['field', 13, {'temporal-unit': 'week'}]], 'filter': F2026}, 'line')
agg = [['aggregation-options', ['sum-where', ['field', 5, None], ['=', CAT, c]], {'name': c, 'display-name': c}]
       for c in ['Doohickey', 'Gadget', 'Gizmo', 'Widget']]
agg.append(['aggregation-options', ['distinct', ['field', 11, None]], {'name': 'Clients', 'display-name': 'Clients'}])
ids['c_sumif'] = carte('C - SumIf par catégorie + clients',
    {'source-table': 2, 'aggregation': agg, 'breakout': [MOIS], 'filter': F2026}, 'bar')
SQL = """SELECT strftime('%Y-%m-01', o.CREATED_AT) AS mois, p.CATEGORY AS serie, SUM(o.TOTAL) AS valeur
FROM ORDERS o JOIN PRODUCTS p ON p.ID = o.PRODUCT_ID
WHERE o.CREATED_AT >= '2026-01-01' AND o.CREATED_AT < '2027-01-01'
GROUP BY 1, 2
UNION ALL
SELECT strftime('%Y-%m-01', o.CREATED_AT), 'Clients', COUNT(DISTINCT o.USER_ID)
FROM ORDERS o
WHERE o.CREATED_AT >= '2026-01-01' AND o.CREATED_AT < '2027-01-01'
GROUP BY 1
ORDER BY 1"""
ids['d_sql'] = carte('D - SQL UNION ALL', None, 'bar', {'graph.dimensions': ['mois', 'serie'], 'graph.metrics': ['valeur']}, native=SQL)
dash = api('POST', '/dashboard', {'name': 'Recherche combiner', 'collection_id': col})['id']
api('PUT', f'/dashboard/{dash}', {'dashcards': [
    {'id': -1, 'card_id': ids['ca_mois_cat'], 'row': 0, 'col': 0, 'size_x': 12, 'size_y': 7},
    {'id': -2, 'card_id': ids['clients_mois'], 'row': 0, 'col': 12, 'size_x': 12, 'size_y': 7},
    {'id': -3, 'card_id': ids['c_sumif'], 'row': 7, 'col': 0, 'size_x': 12, 'size_y': 7},
    {'id': -4, 'card_id': ids['d_sql'], 'row': 7, 'col': 12, 'size_x': 12, 'size_y': 7}]})
ids['dashboard'] = dash
json.dump(ids, open(os.path.join(HERE, 'ids.json'), 'w'), indent=1)
print(ids)
