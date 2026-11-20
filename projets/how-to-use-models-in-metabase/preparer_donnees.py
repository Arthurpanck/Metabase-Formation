#!/usr/bin/env python3
"""Données propres à « How to use models in Metabase » (056).
L'original part de :
  - la page « Models » avec 6 modèles (Orders with People dans Examples, 5 autres dans Our analytics, description « A model ») ;
  - le tableau de bord « Survey report » (collection personnelle) : 8 cartes construites sur un modèle « Survey results »
    (Invoices résumé par compte, joint à Feedback et Accounts, 4 colonnes personnalisées) ;
  - un tableau de bord vide « Delightful Dashboard » (Our analytics) où la démo ajoute une question.
La démo enregistre ensuite un NOUVEAU modèle du même nom dans « Nos analyses » (le modèle préexistant est rangé dans la
collection personnelle de l'administrateur, comme le tableau de bord de l'original : la page « Modèles » ne le liste pas).
  python3 preparer_donnees.py            # crée tout -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime ce qu'une prise a créé et recrée tout
Variables : MB_BASE (défaut http://localhost:3000), MB_SESSION_FILE (défaut ../../outils/metabase/session.txt),
MB_IDS (fichier ids.json écrit, défaut à côté de ce script).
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

N = json.load(open(os.path.join(HERE, 'noms.json')))
C = N['cartes']
meta = api('GET', '/database/1/metadata')
T = {t['name']: t for t in meta['tables']}
F = {tn: {f['name']: f['id'] for f in t['fields']} for tn, t in T.items()}
moi = api('GET', '/user/current')
PERSO = moi['personal_collection_id']
ck = lambda n: json.dumps(['name', n], separators=(',', ':'))

def fld(table, col, **o):
    return ['field', F[table][col], o or None]

# --- requête du modèle : Invoices → Moyenne de Payment par Account ID, puis jointures sur le résultat ----------------------
FB, AC = 'Feedback - Account', 'Accounts'
def requete_modele():
    acc_id = ['field', 'ACCOUNT_ID', {'base-type': 'type/BigInteger'}]
    avg = ['field', 'avg', {'base-type': 'type/Float'}]
    body = fld('FEEDBACK', 'BODY', **{'join-alias': FB})
    return {'database': 1, 'type': 'query', 'query': {
        'source-query': {'source-table': T['INVOICES']['id'],
                         'aggregation': [['avg', fld('INVOICES', 'PAYMENT')]],
                         'breakout': [fld('INVOICES', 'ACCOUNT_ID')]},
        'joins': [
            {'source-table': T['FEEDBACK']['id'], 'alias': FB, 'fields': 'all', 'strategy': 'inner-join',
             'condition': ['=', acc_id, fld('FEEDBACK', 'ACCOUNT_ID', **{'join-alias': FB})]},
            {'source-table': T['ACCOUNTS']['id'], 'alias': AC, 'fields': 'all', 'strategy': 'left-join',
             'condition': ['=', acc_id, fld('ACCOUNTS', 'ID', **{'join-alias': AC})]}],
        'expressions': {
            N['valeur_elevee']: ['case', [[['>', avg, 2000], N['forte']]], {'default': N['standard']}],
            N['couleur']: ['case', [[['contains', body, 'color'], True]], {'default': False}],
            N['odeur']: ['case', [[['or', ['contains', body, 'smell'], ['contains', body, 'aroma'], ['contains', body, 'noses']], True]],
                         {'default': False}],
            N['jours']: ['datetime-diff', fld('ACCOUNTS', 'CREATED_AT', **{'join-alias': AC}),
                         fld('FEEDBACK', 'DATE_RECEIVED', **{'join-alias': FB}), 'day']}}}

def creer_modele(nom, coll):
    return api('POST', '/card', {'name': nom, 'type': 'model', 'collection_id': coll, 'display': 'table',
                                 'dataset_query': requete_modele(), 'visualization_settings': {}})['id']

def sur_modele(mid, aggregation, breakout=None, filtre=None):
    q = {'source-table': f'card__{mid}', 'aggregation': aggregation}
    if breakout: q['breakout'] = breakout
    if filtre: q['filter'] = filtre
    return {'database': 1, 'type': 'query', 'query': q}

def mf(nom, bt='type/Text', **o):   # colonne du modèle
    return ['field', nom, {'base-type': bt, **o}]

def cartes_rapport(mid):
    c = {}
    def carte(cle, display, dq, vs=None):
        c[cle] = api('POST', '/card', {'name': C[cle], 'collection_id': PERSO, 'display': display, 'dataset_query': dq,
                                       'visualization_settings': {'version': 2, **(vs or {})}})['id']
    rating = mf(f'{FB}__RATING', 'type/Integer')
    carte('note_moyenne', 'gauge', sur_modele(mid, [['avg', rating]]),
          {'gauge.segments': [{'min': 0, 'max': 2, 'color': '#F2A86F', 'label': ''},
                              {'min': 2, 'max': 3.5, 'color': '#F9D45C', 'label': ''},
                              {'min': 3.5, 'max': 5, 'color': '#98D9D9', 'label': ''}]})
    carte('jours_actifs', 'scalar', sur_modele(mid, [['avg', mf(N['jours'], 'type/Integer')]]),
          {'column_settings': {ck('avg'): {'decimals': 0}}})
    carte('repartition', 'row', sur_modele(mid, [['count']], [mf(f'{AC}__PLAN'), mf(f'{FB}__RATING_MAPPED')]),
          {'stackable.stack_type': 'normalized', 'graph.dimensions': [f'{AC}__PLAN', f'{FB}__RATING_MAPPED'], 'graph.metrics': ['count']})
    carte('note_valeur', 'bar', sur_modele(mid, [['avg', rating]], [mf(N['valeur_elevee'])]),
          {'graph.show_values': True, 'series_settings': {'avg': {'color': '#C7B3DE'}}})
    carte('mention', 'row', sur_modele(mid, [['count']], [mf(N['valeur_elevee']), mf(N['couleur'], 'type/Boolean')]),
          {'stackable.stack_type': 'normalized', 'graph.dimensions': [N['valeur_elevee'], N['couleur']], 'graph.metrics': ['count'],
           'series_settings': {'true': {'title': N['series_mention']['true'], 'color': '#69C8C8'},
                               'false': {'title': N['series_mention']['false'], 'color': '#F7C1C7'}}})
    carte('mention_couleur', 'scalar', sur_modele(mid, [['count']], filtre=['=', mf(N['couleur'], 'type/Boolean'), True]))
    carte('mention_odeur', 'scalar', sur_modele(mid, [['count']], filtre=['=', mf(N['odeur'], 'type/Boolean'), True]))
    carte('par_mois', 'line', sur_modele(mid, [['count']], [mf(f'{FB}__DATE_RECEIVED', 'type/DateTime', **{'temporal-unit': 'month'})]))
    return c

DISPOSITION = [  # (carte, col, rangée, largeur, hauteur) sur la grille de 24 colonnes
    ('note_moyenne', 0, 0, 9, 5), ('jours_actifs', 0, 5, 9, 2), ('repartition', 9, 0, 15, 7),
    ('note_valeur', 0, 7, 9, 6), ('mention', 9, 7, 10, 6), ('mention_couleur', 19, 7, 5, 3), ('mention_odeur', 19, 10, 5, 3),
    ('par_mois', 0, 13, 24, 5)]

def tableau_rapport(cartes):
    d = api('POST', '/dashboard', {'name': N['rapport'], 'collection_id': PERSO})
    dc = [{'id': -(i + 1), 'card_id': cartes[k], 'col': x, 'row': y, 'size_x': w, 'size_y': h,
           'parameter_mappings': [], 'visualization_settings': {}} for i, (k, x, y, w, h) in enumerate(DISPOSITION)]
    api('PUT', f"/dashboard/{d['id']}", {'dashcards': dc})
    return d['id']

def tout_supprimer():
    noms_cartes = set(C.values()) | {N['modele']} | {m for m, _ in N['modeles_exemple']}
    for d in api('GET', '/dashboard'):
        if d['name'] in (N['rapport'], N['tableau_vide']):
            api('DELETE', f"/dashboard/{d['id']}")
    for c in api('GET', '/card'):
        # objets de ce projet + questions enregistrées pendant une prise sur le modèle (nom auto contenant le nom du modèle)
        if c['name'] in noms_cartes or N['modele'] in c['name'] or c['name'] == N['question_paiement']:
            if c['id'] != 1:
                api('DELETE', f"/card/{c['id']}")
    try: api('PUT', '/setting/persisted-models-enabled', {'value': False})
    except Exception as e: print('persistance :', e)

def creer():
    ids = {'perso': PERSO, 'tables': {k: T[k]['id'] for k in ('FEEDBACK', 'ACCOUNTS', 'INVOICES')},
           'champs': {f'{t}.{c}': F[t][c] for t in ('FEEDBACK', 'ACCOUNTS', 'INVOICES') for c in F[t]}}
    # page « Modèles » : 6 modèles comme l'original (Orders + People d'exemple + 5 modèles dans Nos analyses)
    api('PUT', '/card/1', {'description': N['description_modele']})
    ids['modeles_exemple'] = []
    for nom, table in N['modeles_exemple']:
        ids['modeles_exemple'].append(api('POST', '/card', {
            'name': nom, 'type': 'model', 'collection_id': None, 'display': 'table', 'description': N['description_modele'],
            'dataset_query': {'database': 1, 'type': 'query', 'query': {'source-table': T[table]['id']}},
            'visualization_settings': {}})['id'])
    # modèle préexistant (collection personnelle de l'administrateur) et tableau de bord « Rapport d'enquête »
    ids['modele_ancien'] = creer_modele(N['modele'], PERSO)
    ids['cartes'] = cartes_rapport(ids['modele_ancien'])
    ids['rapport'] = tableau_rapport(ids['cartes'])
    ids['tableau_vide'] = api('POST', '/dashboard', {'name': N['tableau_vide'], 'collection_id': None})['id']
    # requête du modèle (pour l'URL de l'éditeur pendant la démo)
    ids['requete_modele'] = requete_modele()
    try: api('POST', '/search/force-reindex')
    except Exception as e: print('réindexation :', e)
    json.dump(ids, open(os.environ.get('MB_IDS', os.path.join(HERE, 'ids.json')), 'w'), ensure_ascii=False, indent=1)
    print('ok', {k: v for k, v in ids.items() if k not in ('champs', 'requete_modele')})

if __name__ == '__main__':
    tout_supprimer()   # sans option comme avec --reset : on repart toujours de zéro
    creer()
