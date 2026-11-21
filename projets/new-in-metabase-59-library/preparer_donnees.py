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


NOMS = {  # mêmes traductions que la vidéo 001 (projets/metabase-concepts)
    37: "Tendance Aerodynamic Copper Knife", 25: "Tous les abonnements en tableau", 22: "Note moyenne des produits",
    21: "Produits les plus vendus", 6: "Tunnel de commande", 31: "Tunnel de commande - modifié",
    3: "Satisfaction client par catégorie", 5: "Réponses à l'enquête client", 34: "Remises accordées par trimestre",
    29: "Tendance Enormous Wool Car", 26: "Tendance Heavy-Duty Silk Chair", 23: "Abonnement le plus récent",
    19: "Nombre de commandes", 16: "Nombre d'abonnements", 38: "Répartition de la valeur des commandes par catégorie",
    1: "Commandes + Personnes", 10: "Commandes par source et par trimestre", 24: "Commandes par catégorie de produit",
    36: "Commandes par source et par tranche d'âge", 35: "Commandes par source et par âge", 32: "Personnes avec âge",
    7: "Répartition des produits", 18: "Commandes par catégorie et par âge", 4: "Commandes par catégorie et par tranche d'âge",
    27: "Quantité vendue par trimestre", 9: "Chiffre d'affaires", 12: "Chiffre d'affaires et commandes dans le temps",
    13: "Chiffre d'affaires par catégorie de produit", 2: "Chiffre d'affaires par État",
    17: "Objectif de chiffre d'affaires du trimestre", 28: "Chiffre d'affaires par tranche d'âge",
    33: "Chiffre d'affaires par âge", 15: "Chiffre d'affaires par trimestre", 14: "Sièges des abonnements dans le temps",
    8: "Montant des commandes et remise accordée", 20: "Total des commandes par catégorie de produit",
    39: "Total des commandes ce trimestre", 30: "Clients uniques par mois", 11: "Parcours des utilisateurs",
}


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
    # collection d'exemples et ses questions en français (mêmes noms que 001 / 074) ; administrateur renommé
    api('PUT', '/collection/2', {"name": "Exemples"})
    for cid, nom in NOMS.items():
        api('PUT', f'/card/{cid}', {"name": nom})
    me = api('GET', '/user/current')
    api('PUT', f"/user/{me['id']}", {"first_name": "Camille", "last_name": "Martin"})
    # collection « Données » (racine) avec la question brute « Products » : page filmée de la section
    # « Bibliothèque > Données » de l'appli principale (illustration Pro, voir scenes.js)
    cols = [c for c in api('GET', '/collection') if c.get('name') == 'Données' and not c.get('archived')]
    col = cols[0] if cols else api('POST', '/collection', {"name": "Données", "parent_id": None})
    items = api('GET', f"/collection/{col['id']}/items")['data']
    q = next((x for x in items if x['model'] == 'card' and x['name'] == 'Products'), None)
    if not q:
        q = api('POST', '/card', {"name": "Products", "collection_id": col['id'], "display": "table", "visualization_settings": {},
                                  "dataset_query": {"type": "query", "database": db['id'], "query": {"source-table": prod['id']}}})
    ids = {'collection_donnees': col['id'], 'question_products': q['id'], 'db': db['id'], 'schema': prod['schema'], 'tables': {n.lower(): t['id'] for n, t in tables.items()},
           'champs_products': champs}
    json.dump(ids, open(ids_path, 'w'), indent=1)
    print('ok', ids_path)


if __name__ == '__main__':
    preparer()
