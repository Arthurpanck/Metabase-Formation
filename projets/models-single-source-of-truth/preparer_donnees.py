#!/usr/bin/env python3
"""Données de « Les modèles Metabase » (création originale, refonte R6 de décembre 2026), Metabase 0.65.8 en français.

Histoire (voix « je ») : je veux savoir si les clients sont satisfaits selon leur profil. Trois tables brutes de trois outils :
  Feedback (outil d'enquête), Accounts (CRM), Invoices (facturation).
  Partie 1 : la vidéo CONSTRUIT le modèle « Résultats de l'enquête » (Invoices résumé : Moyenne de Payment par Account ID,
             jointures Feedback et Accounts, colonnes « Compte à forte valeur » et « Client satisfait »).
  Partie 2 : trois questions à partir du modèle.
  Partie 3 : « Ventes détaillées » (question enregistrée ici, longue à construire : Orders + Products + People,
             colonnes « Avec remise » et « Tranche d'âge ») est transformée en modèle.
  Partie 4 : métadonnées du modèle de l'enquête.

  python3 preparer_donnees.py --reset            # avant CHAQUE prise : rien de ce que la vidéo crée n'existe
  python3 preparer_donnees.py --reset --etat 2   # + le modèle de l'enquête (pour déboguer les parties 2 et suivantes)
  python3 preparer_donnees.py --reset --etat 4   # + « Ventes détaillées » déjà transformée en modèle
Variables : MB_BASE, MB_SESSION_FILE, MB_IDS.
"""
import json, os, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
IDS = os.environ.get('MB_IDS', os.path.join(HERE, 'ids.json'))


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:800]}')


N = json.load(open(os.path.join(HERE, 'noms.json')))
meta = api('GET', '/database/1/metadata')
T = {t['name']: t['id'] for t in meta['tables']}
F = {t['name']: {f['name']: f['id'] for f in t['fields']} for t in meta['tables']}
fld = lambda t, c, **o: ['field', F[t][c], o or None]
FB, AC = 'Feedback - Account', 'Accounts'


def requete_enquete():
    acc = ['field', 'ACCOUNT_ID', {'base-type': 'type/BigInteger'}]
    avg = ['field', 'avg', {'base-type': 'type/Float'}]
    return {'database': 1, 'type': 'query', 'query': {
        'source-query': {'source-table': T['INVOICES'], 'aggregation': [['avg', fld('INVOICES', 'PAYMENT')]],
                         'breakout': [fld('INVOICES', 'ACCOUNT_ID')]},
        'joins': [
            {'source-table': T['FEEDBACK'], 'alias': FB, 'fields': 'all', 'strategy': 'inner-join',
             'condition': ['=', acc, fld('FEEDBACK', 'ACCOUNT_ID', **{'join-alias': FB})]},
            {'source-table': T['ACCOUNTS'], 'alias': AC, 'fields': 'all', 'strategy': 'left-join',
             'condition': ['=', acc, fld('ACCOUNTS', 'ID', **{'join-alias': AC})]}],
        'expressions': {
            N['forte_valeur']: ['case', [[['>', avg, N['seuil']], N['forte']]], {'default': N['standard']}],
            N['satisfait']: ['case', [[['>=', fld('FEEDBACK', 'RATING', **{'join-alias': FB}), 4], N['oui']]], {'default': N['non']}]}}}


def requete_ventes():
    return {'database': 1, 'type': 'query', 'query': {
        'source-table': T['ORDERS'],
        'joins': [
            {'source-table': T['PRODUCTS'], 'alias': 'Products', 'fields': 'all', 'strategy': 'left-join',
             'condition': ['=', fld('ORDERS', 'PRODUCT_ID'), fld('PRODUCTS', 'ID', **{'join-alias': 'Products'})]},
            {'source-table': T['PEOPLE'], 'alias': 'People', 'fields': 'all', 'strategy': 'left-join',
             'condition': ['=', fld('ORDERS', 'USER_ID'), fld('PEOPLE', 'ID', **{'join-alias': 'People'})]}],
        'expressions': {
            N['avec_remise']: ['case', [[['>', fld('ORDERS', 'DISCOUNT'), 0], N['oui']]], {'default': N['non']}],
            N['age']: ['datetime-diff', fld('PEOPLE', 'BIRTH_DATE', **{'join-alias': 'People'}), fld('ORDERS', 'CREATED_AT'), 'year']}}}


def tout_supprimer():
    nos = {N['modele'], N['ventes']} | set(N.get('autres_noms', []))
    for c in api('GET', '/card?f=all'):
        if c['name'] in nos or N['modele'] in c['name'] or N['ventes'] in c['name'] or c.get('collection_id') is None and c['type'] != 'metric' and c['id'] > 40:
            api('DELETE', f"/card/{c['id']}")
    for d in api('GET', '/dashboard'):
        if d['name'] not in ('E-commerce Insights',):
            api('DELETE', f"/dashboard/{d['id']}")
    # contenu d'exemple (en anglais) hors champ : la page « Modèles » et les sélecteurs ne montrent que nos objets
    for c in api('GET', '/collection'):
        if c.get('name') in ('Examples', 'Exemples') and not c.get('archived'):
            api('PUT', f"/collection/{c['id']}", {'archived': True})
    # nombres et dates au format français (espace des milliers, virgule décimale ; 20/11/2020)
    api('PUT', '/setting/custom-formatting', {'value': {'type/Number': {'number_separators': ', '},
                                                        'type/Temporal': {'date_style': 'D/M/YYYY', 'time_enabled': None}}})
    # Account ID affiché en nombres (la base d'exemple 0.65 le remplace par l'e-mail du compte)
    for t, c in (('FEEDBACK', 'ACCOUNT_ID'), ('INVOICES', 'ACCOUNT_ID')):
        try: api('DELETE', f"/field/{F[t][c]}/dimension")
        except SystemExit as e: print('remappage', t, c, e)
    # l'administrateur de préparation s'appelait « Metabot Demo » : « Modifié … par Metabot Demo » prêtait à confusion (QA)
    moi = api('GET', '/user/current')
    if moi.get('first_name') != 'Équipe':
        api('PUT', f"/user/{moi['id']}", {'first_name': 'Équipe', 'last_name': 'Data'})
    try: api('PUT', '/setting/persisted-models-enabled', {'value': False})
    except SystemExit as e: print('persistance :', e)


def creer(etat):
    ids = {'tables': T, 'champs': F}
    ids['ventes'] = api('POST', '/card', {'name': N['ventes'], 'description': N['ventes_description'], 'collection_id': None,
                                         'display': 'table', 'dataset_query': requete_ventes(), 'visualization_settings': {}})['id']
    if etat >= 2:
        ids['modele'] = api('POST', '/card', {'name': N['modele'], 'type': 'model', 'collection_id': None, 'display': 'table',
                                             'description': N['modele_description'],
                                             'dataset_query': requete_enquete(), 'visualization_settings': {}})['id']
    if etat >= 4:
        api('PUT', f"/card/{ids['ventes']}", {'type': 'model'})
    ids['requete_enquete'] = requete_enquete()
    try: api('POST', '/search/force-reindex')
    except SystemExit as e: print('réindexation :', e)
    json.dump(ids, open(IDS, 'w'), ensure_ascii=False, indent=1)
    print('ok', {k: v for k, v in ids.items() if k not in ('champs', 'tables', 'requete_enquete')})


if __name__ == '__main__':
    etat = int(sys.argv[sys.argv.index('--etat') + 1]) if '--etat' in sys.argv else 1
    tout_supprimer()
    creer(etat)
