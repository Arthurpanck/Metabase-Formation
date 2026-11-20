#!/usr/bin/env python3
"""Données propres à « Year over year charts » (050).
L'original part d'un tableau de bord existant « Revenue performance » (collection du même nom) avec 3 cartes :
  - « Revenue trend » : tendance (Somme de Total par mois, comparée au mois précédent et au même mois un an plus tôt) ;
  - « Added revenue » : tableau Mois / 1 year ago / This year / % change (mise en forme conditionnelle verte) ;
  - « YoY revenue » : barres « 1 year ago » (rose) et « This year » (vert), Offset(Sum(Total), -12), filtre après agrégation.
Base d'exemple 0.65 = original + 3 ans au jour près ; « cette année » = 2026 (date du jour), l'original montrait 2024.
  python3 preparer_donnees.py            # crée collection, questions, tableau de bord -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime et recrée tout (et les questions qu'une prise aurait enregistrées)
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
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

TXT = json.load(open(os.path.join(HERE, 'noms.json')))


meta = api('GET', '/database/1/metadata')
orders = next(t for t in meta['tables'] if t['name'] == 'ORDERS')
F = {f['name']: f['id'] for f in orders['fields']}
TOTAL, CREATED = ['field', F['TOTAL'], None], F['CREATED_AT']
MOIS = ['field', CREATED, {'temporal-unit': 'month'}]
SOMME = ['sum', TOTAL]
def nom(expr, n):
    return ['aggregation-options', expr, {'name': n, 'display-name': n}]
def ck(n):  # clé de column_settings (sans espace : v27)
    return json.dumps(['name', n], separators=(',', ':'))

def filtre_annee():
    # comme dans la démo : « Created At: Mois » est « cette année » (filtre relatif, après le résumé)
    return ['time-interval', ['field', 'CREATED_AT', {'base-type': 'type/DateTime', 'temporal-unit': 'month'}], 'current', 'year']

def requete_yoy(avec_variation=False, decroissant=False):
    ag = [nom(['offset', {}, SOMME, -12], TXT['il_y_a_1_an']), nom(SOMME, TXT['cette_annee'])]
    if avec_variation:
        ag.append(nom(['-', ['/', SOMME, ['offset', {}, SOMME, -12]], 1], TXT['variation']))
    return {'database': 1, 'type': 'query',
            'query': {'source-query': {'source-table': orders['id'], 'aggregation': ag, 'breakout': [MOIS]},
                      'filter': filtre_annee(),
                      **({'order-by': [['desc', ['field', 'CREATED_AT', {'base-type': 'type/DateTime', 'temporal-unit': 'month'}]]]} if decroissant else {})}}

def cartes(coll):
    c = {}
    c['tendance'] = api('POST', '/card', {
        'name': TXT['tendance'], 'collection_id': coll, 'display': 'smartscalar',
        'dataset_query': {'database': 1, 'type': 'query',
                          'query': {'source-table': orders['id'], 'aggregation': [SOMME], 'breakout': [MOIS]}},
        'visualization_settings': {'version': 2, 'scalar.comparisons': [
            {'id': 'c1', 'type': 'previousPeriod'}, {'id': 'c2', 'type': 'periodsAgo', 'value': 12}],
            'column_settings': {ck('sum'): {'number_style': 'currency', 'currency': 'USD'}}}})['id']
    c['tableau'] = api('POST', '/card', {
        'name': TXT['ajoute'], 'collection_id': coll, 'display': 'table',
        'dataset_query': requete_yoy(True, decroissant=True),   # derniers mois en haut (janv.-mars 2026 n'ont pas d'« il y a 1 an » : début des données en avril 2025)
        'visualization_settings': {'version': 2, 'column_settings': {
            ck('CREATED_AT'): {'column_title': TXT['mois'], 'date_style': 'MMM', 'date_abbreviate': True},
            ck(TXT['variation']): {'number_style': 'percent', 'decimals': 2}},
            'table.column_formatting': [{'columns': [TXT['variation']], 'type': 'range', 'colors': ['#FFFFFF', '#84BB4C'],
                                         'min_type': None, 'max_type': None, 'operator': '=', 'value': '', 'color': '#84BB4C',
                                         'highlight_row': False, 'id': 0}]}})['id']
    c['barres'] = api('POST', '/card', {
        'name': TXT['yoy'], 'collection_id': coll, 'display': 'bar',
        'dataset_query': requete_yoy(False),
        'visualization_settings': {'version': 2, 'graph.dimensions': ['CREATED_AT'],
                                   'graph.metrics': [TXT['il_y_a_1_an'], TXT['cette_annee']], 'graph.x_axis.title_text': 'Created At',
                                   'series_settings': {TXT['il_y_a_1_an']: {'color': '#EF8C8C'},
                                                       TXT['cette_annee']: {'color': '#88BF4D'}}}})['id']
    return c

def tout_supprimer():
    for d in api('GET', '/dashboard'):
        if d['name'] == TXT['tableau_de_bord']:
            api('DELETE', f"/dashboard/{d['id']}")
    for c in api('GET', '/card'):
        if c['name'] in (TXT['tendance'], TXT['ajoute'], TXT['yoy']) or c.get('creator', {}).get('email', '').startswith('metabot'):
            api('DELETE', f"/card/{c['id']}")
    for k in api('GET', '/collection'):
        if k.get('name') == TXT['collection'] and not k.get('archived'):
            api('PUT', f"/collection/{k['id']}", {'archived': True})
    for k in api('GET', '/collection?archived=true'):
        if k.get('name') == TXT['collection']:
            try: api('DELETE', f"/collection/{k['id']}")
            except Exception: pass

tout_supprimer()
coll = api('POST', '/collection', {'name': TXT['collection'], 'color': '#509EE3'})['id']
c = cartes(coll)
dash = api('POST', '/dashboard', {'name': TXT['tableau_de_bord'], 'collection_id': coll})['id']
G = TXT['grille']   # {'tendance': [col,row,w,h], ...}
dcs = [{'id': -i - 1, 'card_id': c[k], 'col': G[k][0], 'row': G[k][1], 'size_x': G[k][2], 'size_y': G[k][3],
        'parameter_mappings': [], 'visualization_settings': {}} for i, k in enumerate(['tendance', 'tableau', 'barres'])]
api('PUT', f'/dashboard/{dash}', {'dashcards': dcs, 'width': TXT.get('largeur', 'fixed')})
ids = {'orders': orders['id'], 'champs': F, 'collection': coll, 'dashboard': dash, 'cartes': c}
json.dump(ids, open(os.path.join(HERE, 'ids.json'), 'w'))
print('ok', ids)
