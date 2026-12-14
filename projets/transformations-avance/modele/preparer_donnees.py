#!/usr/bin/env python3
"""Données de la section « partir d'un modèle » (ajout du 14 décembre 2026 à l'Avancé 10 « Transformations Metabase »).

La section est insérée entre la question « Nombre par Category » et « Enchaînons maintenant des transformations » :
l'écran « Transformation des données » y montre « Ventes par jour » puis « Commandes nettoyées » (créée par la vidéo).
On réutilise `../preparer_donnees.py` (entrepôt PostgreSQL, « Ventes par jour »), puis on recrée par l'API :
  - « Commandes nettoyées » (même SQL que la vidéo, table commandes_nettoyees), créée APRÈS « Ventes par jour » (même ordre) ;
  - le modèle « Commandes avec catégorie » (même jointure commandes-produits, sans variable) dans « Nos analyses ».

  python3 preparer_donnees.py            # une fois (après ../preparer_donnees.py)
  python3 preparer_donnees.py --reset    # avant CHAQUE prise
"""
import json, os, subprocess, sys, urllib.request
ICI = os.path.dirname(os.path.abspath(__file__))
PARENT = os.path.dirname(ICI)
RACINE = os.path.abspath(os.path.join(PARENT, '../..'))
subprocess.run([sys.executable, os.path.join(PARENT, 'preparer_donnees.py')] + sys.argv[1:], check=True)
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(RACINE, 'outils/metabase/session.txt'))).read().strip()
ids = json.load(open(os.path.join(PARENT, 'ids.json')))
MODELE = 'Commandes avec catégorie'
SQL_MODELE = """SELECT
  orders.id,
  orders.created_at,
  products.category,
  products.title AS product,
  orders.quantity,
  orders.total
FROM
  orders
  JOIN products ON orders.product_id = products.id"""
SQL_NETTOYEES = SQL_MODELE.replace('FROM\n  orders\n', 'FROM\n  {{orders}}\n')
# en-têtes de l'aperçu comme ceux de la table « Commandes nettoyées » vue juste avant (ID, Created At, Category…) ;
# sans alias, un modèle SQL affiche les noms bruts (id, created_at…) (QA)
SQL_MODELE = """SELECT
  orders.id AS "ID",
  orders.created_at AS "Created At",
  products.category AS "Category",
  products.title AS "Product",
  orders.quantity AS "Quantity",
  orders.total AS "Total"
FROM
  orders
  JOIN products ON orders.product_id = products.id"""


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


# le parent (--reset) supprime les transformations sauf « Ventes par jour » recréée, et les questions de l'entrepôt
for t in api('GET', '/transform'):
    if t['name'] != 'Ventes par jour':
        api('DELETE', f"/transform/{t['id']}")
for c in api('GET', '/card?f=all'):
    if c['name'] == MODELE:
        api('DELETE', f"/card/{c['id']}")
tag = {"id": "orders", "name": "orders", "display-name": "Orders", "type": "table", "table-id": ids['tables']['orders']}
n = api('POST', '/transform', {"name": "Commandes nettoyées", "tag_ids": [],
        "source": {"type": "query", "query": {"database": ids['db'], "type": "native",
                   "native": {"query": SQL_NETTOYEES, "template-tags": {"orders": tag}}}},
        "target": {"type": "table", "schema": "public", "name": "commandes_nettoyees"}})
m = api('POST', '/card', {"name": MODELE, "type": "model", "display": "table", "visualization_settings": {}, "collection_id": None,
        "dataset_query": {"type": "native", "database": ids['db'], "native": {"query": SQL_MODELE}}})
# collection d'exemples de Metabase (« Examples », nom anglais) : archivée, sinon elle s'affiche sous le modèle dans le sélecteur
for c in api('GET', '/collection'):
    if c.get('name') == 'Examples' and not c.get('archived') and isinstance(c.get('id'), int):
        api('PUT', f"/collection/{c['id']}", {"archived": True})
print('modele ok : transformation', n['id'], '« Commandes nettoyées », modèle', m['id'], f'« {MODELE} »')
