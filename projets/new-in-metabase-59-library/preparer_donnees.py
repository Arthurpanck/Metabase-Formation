#!/usr/bin/env python3
"""Données propres à « New in Metabase 59: Library » (057).

La Bibliothèque est une fonction Pro (jeton de l'édition libre : `library: false`). On filme le Studio de données réel
(édition libre, thème sombre) et la Bibliothèque est montrée en illustration (voir scenes.js). Les données : la base
d'exemple seule, table Products (nom inchangé, comme dans les autres vidéos) avec sa description et celles de ses
champs traduites.

  python3 preparer_donnees.py            # création (une fois, Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise (idempotent)
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE). MB_BASE / MB_IDS pour une instance de travail.
"""
import json, os, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.environ.get('MB_IDS', os.path.join(HERE, 'ids.json'))


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:400]}')


TABLE_DESC = "Le catalogue de tous les produits jamais vendus par la célèbre Sample Company."
CHAMPS = {
    'ID': "Numéro du produit, à usage interne. Dans toute communication externe, utilisez le titre ou l'EAN.",
    'EAN': "Le code article international : un nombre à 13 chiffres qui identifie le produit de façon unique.",
    'TITLE': "Le nom du produit tel qu'il doit être affiché aux clients.",
    'CATEGORY': "Le type de produit. Valeurs possibles : Doohickey, Gadget, Gizmo et Widget.",
    'VENDOR': "La provenance du produit.",
    'PRICE': "Le prix catalogue du produit. Ce n'est pas toujours le prix de vente, à cause des remises, promotions, etc.",
    'RATING': "La note moyenne donnée au produit par les utilisateurs, de 1 à 5.",
    'CREATED_AT': "La date d'ajout du produit au catalogue.",
}


def preparer():
    db = next(d for d in api('GET', '/database')['data'] if d.get('is_sample'))
    tables = {t['name']: t for t in api('GET', '/table') if t['db_id'] == db['id']}
    prod = tables['PRODUCTS']
    api('PUT', f"/table/{prod['id']}", {"description": TABLE_DESC})
    md = api('GET', f"/table/{prod['id']}/query_metadata")
    champs = {}
    for f in md['fields']:
        if f['name'] in CHAMPS:
            api('PUT', f"/field/{f['id']}", {"description": CHAMPS[f['name']]})
        champs[f['name']] = f['id']
    ids = {'db': db['id'], 'schema': prod['schema'], 'tables': {n.lower(): t['id'] for n, t in tables.items()},
           'champs_products': champs}
    json.dump(ids, open(ids_path, 'w'), indent=1)
    print('ok', ids_path)


if __name__ == '__main__':
    preparer()
