#!/usr/bin/env python3
"""Données de « Paramétrer et personnaliser un graphique » (création originale, sans vidéo d'origine,
Metabase 0.65.8 en français, édition libre).

État de départ voulu (recréé à chaque appel, `--reset` compris) :
  - deux modèles aux colonnes renommées en français (titres automatiques, axes et légendes lisibles) :
      « Commandes » (Orders + Products → Category) : Date de commande, Montant, Remise, Quantité, Catégorie ;
      « Produits » (Products) : Produit, Catégorie, Fournisseur, Prix, Note ;
  - nombres au format français (espace des milliers, virgule décimale) ; collection « Examples » -> « Exemples » ;
  - un tableau de bord « Revue mensuelle des ventes » (collection « Nos analyses ») dont les questions sont enregistrées
    DANS le tableau de bord, encore sous leur forme brute ; la vidéo les personnalise une à une et les sauvegarde :
      1. « Ventes mensuelles »            Commandes, Somme de Montant par Date de commande: Mois, 12 mois précédents -> barres
      2. « Taux de remise par mois »      Orders, part des commandes avec remise (0,097…) par mois       -> courbe
      3. « Catalogue produits »           Products (Title, Category, Price, Rating)                      -> tableau
      4. « Ventes par catégorie »         Orders, Somme de Total par Product → Category                   -> camembert
      5. « Chiffre d'affaires du mois dernier »  Orders, Somme de Total, mois précédent                   -> nombre
      6. « Ventes mensuelles par catégorie »  Somme de Montant par mois et par Catégorie, 6 mois           -> barres

  python3 preparer_donnees.py            # première fois -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime le tableau de bord et ses questions, recrée tout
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


TDB = "Revue mensuelle des ventes"
meta = api('GET', '/database/1/metadata')
T = {t['name']: t for t in meta['tables']}
F = {(t['name'], f['name']): f['id'] for t in meta['tables'] for f in t['fields']}
ORD, PROD = T['ORDERS']['id'], T['PRODUCTS']['id']
total, cree = ['field', F['ORDERS', 'TOTAL'], None], F['ORDERS', 'CREATED_AT']
remise = ['field', F['ORDERS', 'DISCOUNT'], None]
categorie = ['field', F['PRODUCTS', 'CATEGORY'], {'source-field': F['ORDERS', 'PRODUCT_ID']}]
mois = ['field', cree, {'temporal-unit': 'month'}]
douze_mois = ['time-interval', ['field', cree, None], -12, 'month']


MODELES = ("Commandes", "Produits")


def nettoyer():
    n = 0
    for c in api('GET', '/card?f=all'):
        if c.get('type') == 'model' and c['name'] in MODELES and not c.get('archived'):
            api('DELETE', f"/card/{c['id']}"); n += 1
    for d in api('GET', '/dashboard'):
        if d['name'] == TDB:
            for dc in api('GET', f"/dashboard/{d['id']}").get('dashcards', []):
                if dc.get('card_id'):
                    try: api('DELETE', f"/card/{dc['card_id']}"); n += 1
                    except Exception: pass
            api('DELETE', f"/dashboard/{d['id']}"); n += 1
    return n


def modele(nom, requete, noms):
    c = api('POST', '/card', {'name': nom, 'type': 'model', 'display': 'table', 'visualization_settings': {},
                              'collection_id': None, 'dataset_query': {'database': 1, 'type': 'query', 'query': requete}})
    md = c['result_metadata']
    for m in md: m['display_name'] = noms.get(m['name'], m['display_name'])
    c = api('PUT', f"/card/{c['id']}", {'result_metadata': md})
    return c['id'], {m['name']: m['field_ref'] for m in c['result_metadata']}


def q(nom, requete, display='table', vs=None, tdb=None, desc=None):
    return api('POST', '/card', {
        'name': nom, 'type': 'question', 'display': display, 'description': desc,
        'visualization_settings': vs or {}, 'collection_id': None, 'dashboard_id': tdb,
        'dataset_query': {'database': 1, 'type': 'query', 'query': requete}})


def preparer():
    api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "}}})
    api('PUT', '/setting/site-url', {"value": base})
    ex = [c for c in api('GET', '/collection') if c.get('name') in ('Examples', 'Exemples')]
    if ex: api('PUT', f"/collection/{ex[0]['id']}", {"name": "Exemples"})
    moi = api('GET', '/user/current')
    api('PUT', f"/user/{moi['id']}", {'first_name': 'Camille', 'last_name': 'Martin'})
    supp = nettoyer()

    mc, C = modele("Commandes", {
        'source-table': ORD,
        # Catégorie en expression (et non en colonne jointe) : sinon le titre automatique dit « Products → Catégorie »
        'expressions': {'Catégorie': ['field', F['PRODUCTS', 'CATEGORY'], {'source-field': F['ORDERS', 'PRODUCT_ID']}]},
        'fields': [['field', F['ORDERS', n], None] for n in ('ID', 'CREATED_AT', 'TOTAL', 'DISCOUNT', 'QUANTITY')]
                  + [['expression', 'Catégorie']]},
        {'CREATED_AT': 'Date de commande', 'TOTAL': 'Montant', 'DISCOUNT': 'Remise', 'QUANTITY': 'Quantité'})
    mp, P = modele("Produits", {'source-table': PROD, 'fields': [['field', F['PRODUCTS', n], None] for n in
                                                                 ('TITLE', 'CATEGORY', 'VENDOR', 'PRICE', 'RATING')],
                                'order-by': [['asc', ['field', F['PRODUCTS', 'TITLE'], None]]]},
                   {'TITLE': 'Produit', 'CATEGORY': 'Catégorie', 'VENDOR': 'Fournisseur', 'PRICE': 'Prix', 'RATING': 'Note'})
    src = f'card__{mc}'
    montant, date = C['TOTAL'], C['CREATED_AT']
    dmois = [date[0], date[1], {**(date[2] or {}), 'temporal-unit': 'month'}]
    d12 = ['time-interval', date, -12, 'month']
    d = api('POST', '/dashboard', {'name': TDB, 'collection_id': None,
                                   'description': "Chaque mois, les ventes de l'entreprise en un coup d'œil"})
    did = d['id']
    c1 = q("Ventes mensuelles", {'source-table': src, 'aggregation': [['sum', montant]], 'breakout': [dmois],
                                  'filter': d12}, 'bar', tdb=did)
    c2 = q("Taux de remise par mois", {'source-table': src, 'aggregation': [
        ['aggregation-options', ['/', ['count-where', ['>', C['DISCOUNT'], 0]], ['count']],
         {'name': 'Taux de remise', 'display-name': 'Taux de remise'}]], 'breakout': [dmois], 'filter': d12},
        'line', tdb=did)
    c3 = q("Catalogue produits", {'source-table': f'card__{mp}'}, 'table', tdb=did)
    c4 = q("Ventes par catégorie", {'source-table': src, 'aggregation': [['sum', montant]], 'breakout': [['field', 'Catégorie', {'base-type': 'type/Text'}]]},
           'pie', tdb=did)
    c5 = q("Chiffre d'affaires du mois dernier", {'source-table': src, 'aggregation': [['sum', montant]],
                                                 'filter': ['time-interval', date, -1, 'month']}, 'scalar', tdb=did,
           vs={'column_settings': {'["name","sum"]': {'number_style': 'currency', 'currency': 'EUR', 'decimals': 0}}})
    c6 = q("Ventes mensuelles par catégorie", {'source-table': src, 'aggregation': [['sum', montant]],
                                               'breakout': [dmois, ['field', 'Catégorie', {'base-type': 'type/Text'}]], 'filter': ['time-interval', date, -6, 'month']},
           'bar', tdb=did)
    pos = [(c5, 0, 0, 6, 5), (c4, 0, 6, 9, 5), (c2, 0, 15, 9, 5),
           (c1, 5, 0, 12, 7), (c6, 5, 12, 12, 7), (c3, 12, 0, 24, 6)]
    dcs = [{'id': -(i + 1), 'card_id': c['id'], 'row': r, 'col': co, 'size_x': w, 'size_y': h,
            'parameter_mappings': [], 'visualization_settings': {}} for i, (c, r, co, w, h) in enumerate(pos)]
    api('PUT', f'/dashboard/{did}', {'dashcards': dcs})
    ids = {'dashboard': did, 'modele_commandes': mc, 'modele_produits': mp, 'ventes': c1['id'], 'remise': c2['id'], 'catalogue': c3['id'], 'camembert': c4['id'],
           'nombre': c5['id'], 'categories': c6['id']}
    json.dump(ids, open(os.path.join(HERE, 'ids.json'), 'w'))
    print('supprimés :', supp, '| créés :', ids)


preparer()
