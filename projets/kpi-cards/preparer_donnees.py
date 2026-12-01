#!/usr/bin/env python3
"""Données de « Les cartes d'indicateurs : nombre, tendance, jauge et progression » (création originale, sans vidéo
d'origine, Metabase 0.65.6.3 en français, édition libre).

État de départ voulu (recréé à chaque appel, `--reset` compris) :
  - nombres au format français (espace des milliers, virgule décimale) ; collection « Examples » -> « Exemples » ;
  - un tableau de bord « Pilotage des ventes » (collection « Nos analyses ») dont la ligne du haut contient quatre
    questions enregistrées DANS le tableau de bord, encore sous leur forme brute ; la vidéo les transforme une à une
    en carte d'indicateur puis les sauvegarde (« Remplacer la question d'origine ») :
      1. « Chiffre d'affaires »                 Orders, Somme de Total                        -> Nombre (compact)
      2. « Chiffre d'affaires par mois »        Orders, Somme de Total par Created At: Mois,
                                                 12 mois précédents (sans le mois en cours)    -> Tendance (+ objectif)
      3. « Note moyenne des produits »          Products, Moyenne de Rating                   -> Jauge (plages)
      4. « Commandes du mois dernier »          Orders, Nombre de lignes, Created At = mois précédent -> Progression
  - en dessous, deux cartes déjà prêtes (non modifiées dans la vidéo) : « Ventes par catégorie » (tableau avec mise en
    forme conditionnelle : échelle de couleurs sur la somme) et « Commandes par mois » (barres).

  python3 preparer_donnees.py            # première fois -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime le tableau de bord et ses questions, recrée tout
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, sys, time, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


TDB = "Pilotage des ventes"
# identifiants de champs de la base d'exemple (0.65.6.3) retrouvés par nom : robuste à une autre instance
meta = api('GET', '/database/1/metadata')
T = {t['name']: t for t in meta['tables']}
F = {(t['name'], f['name']): f['id'] for t in meta['tables'] for f in t['fields']}
ORD, PROD = T['ORDERS']['id'], T['PRODUCTS']['id']
total, cree = ['field', F['ORDERS', 'TOTAL'], None], F['ORDERS', 'CREATED_AT']
categorie = ['field', F['PRODUCTS', 'CATEGORY'], {'source-field': F['ORDERS', 'PRODUCT_ID']}]


def nettoyer():
    n = 0
    for d in api('GET', '/dashboard'):
        if d['name'] == TDB:
            for dc in api('GET', f"/dashboard/{d['id']}").get('dashcards', []):
                if dc.get('card_id'):
                    try: api('DELETE', f"/card/{dc['card_id']}"); n += 1
                    except Exception: pass
            api('DELETE', f"/dashboard/{d['id']}"); n += 1
    return n


def q(nom, requete, display='table', vs=None, tdb=None, desc=None):
    return api('POST', '/card', {
        'name': nom, 'type': 'question', 'display': display, 'description': desc,
        'visualization_settings': vs or {}, 'collection_id': None, 'dashboard_id': tdb,
        'dataset_query': {'database': 1, 'type': 'query', 'query': requete}})


# Fenêtre FIXE (v2, 01/12/2026) : « 12 mois précédents » / « mois dernier » glissaient avec la date du jour (base
# d'exemple à dates fixes) et changeaient les valeurs filmées (20,6k, 354) que disent la voix et le schéma animé. On fige
# la fenêtre de la prise d'origine (23/11/2026) : nov. 2025 → oct. 2026, et oct. 2026 pour la Progression.
DEBUT_12M, DEBUT_MOIS, FIN_MOIS = '2025-11-01', '2026-10-01', '2026-10-31'


def preparer():
    api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "}}})
    api('PUT', '/setting/site-url', {"value": base})          # PIÈGES v63 : liens absolus sur l'instance réelle
    ex = [c for c in api('GET', '/collection') if c.get('name') in ('Examples', 'Exemples')]
    if ex: api('PUT', f"/collection/{ex[0]['id']}", {"name": "Exemples"})
    # le compte administrateur qui crée les contenus s'affiche (« Modifié … par … ») : même nom que le compte filmé (QA)
    moi = api('GET', '/user/current')
    api('PUT', f"/user/{moi['id']}", {'first_name': 'Camille', 'last_name': 'Martin'})
    supp = nettoyer()

    d = api('POST', '/dashboard', {'name': TDB, 'collection_id': None,
                                   'description': "Les indicateurs clés des ventes, en un coup d'œil"})
    did = d['id']
    c1 = q("Chiffre d'affaires", {'source-table': ORD, 'aggregation': [['sum', total]]}, 'scalar', tdb=did)
    c2 = q("Chiffre d'affaires par mois", {'source-table': ORD, 'aggregation': [['sum', total]],
                                            'breakout': [['field', cree, {'temporal-unit': 'month'}]],
                                            'filter': ['between', ['field', cree, None], DEBUT_12M, FIN_MOIS]},
           'line', tdb=did)
    c3 = q("Note moyenne des produits", {'source-table': PROD, 'aggregation': [['avg', ['field', F['PRODUCTS', 'RATING'], None]]]},
           'scalar', tdb=did)
    c4 = q("Commandes du mois dernier", {'source-table': ORD, 'aggregation': [['count']],
                                                  'filter': ['between', ['field', cree, None], DEBUT_MOIS, FIN_MOIS]},
           'scalar', tdb=did)
    c5 = q("Ventes par catégorie", {'source-table': ORD, 'aggregation': [['sum', total], ['count']], 'breakout': [categorie]},
           'table', vs={'table.column_formatting': [
               {'columns': ['sum'], 'type': 'range', 'colors': ['#ffffff', '#88BF4D'], 'min_type': None, 'max_type': None,
                'operator': '=', 'value': '', 'color': '#509EE3', 'highlight_row': False}]}, tdb=did)
    c6 = q("Commandes par mois", {'source-table': ORD, 'aggregation': [['count']],
                                   'breakout': [['field', cree, {'temporal-unit': 'month'}]],
                                   'filter': ['time-interval', ['field', cree, None], -12, 'month']},
           'bar', vs={'graph.dimensions': ['CREATED_AT'], 'graph.metrics': ['count']}, tdb=did)
    # ligne du haut : 4 cartes de 6 colonnes (grille de 24), 4 lignes de haut ; dessous : tableau + barres
    pos = [(c1, 0, 0, 6, 4), (c2, 0, 6, 6, 4), (c3, 0, 12, 6, 4), (c4, 0, 18, 6, 4),
           (c5, 4, 0, 10, 6), (c6, 4, 10, 14, 6)]
    dcs = [{'id': -(i + 1), 'card_id': c['id'], 'row': r, 'col': co, 'size_x': w, 'size_y': h,
            'parameter_mappings': [], 'visualization_settings': {}} for i, (c, r, co, w, h) in enumerate(pos)]
    api('PUT', f'/dashboard/{did}', {'dashcards': dcs})
    ids = {'dashboard': did, 'nombre': c1['id'], 'tendance': c2['id'], 'jauge': c3['id'], 'progression': c4['id'],
           'tableau': c5['id'], 'barres': c6['id']}
    json.dump(ids, open(os.path.join(HERE, 'ids.json'), 'w'))
    print('supprimés :', supp, '| créés :', ids)


preparer()
