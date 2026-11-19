#!/usr/bin/env python3
"""Données propres à CETTE vidéo (021, « From XLOOKUP to database joins »).

L'original travaille sur une petite base « test » : tables Orders (OrderID, ProductID, Quantity) et
Products (ProductID, Name, Price), 10 lignes chacune (les 10 premiers produits de la base d'exemple).
On la recrée en VRAI dans une base PostgreSQL locale (conteneur docker `joinpg`, port 5434), ajoutée à Metabase
sous le nom « test » ; tables et colonnes traduites : commandes (id_commande, id_produit, quantité),
produits (id_produit, nom, prix). Les noms de produits restent ceux de la base d'exemple (noms propres).
Pas de clé étrangère déclarée : comme dans l'original, la condition de jointure se choisit à la main.

  python3 preparer_donnees.py            # conteneur + base + tables + question SQL enregistrée -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions créées par la prise précédente
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, subprocess, sys, time, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
PG, PORT = 'joinpg', 5434

def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t

# valeurs de l'original (identiques aux 10 premiers produits de la base d'exemple, prix arrondis)
COMMANDES = [(1, 4, 2), (2, 7, 3), (3, 5, 2), (4, 6, 6), (5, 8, 5), (6, 7, 3), (7, 4, 5), (8, 5, 7), (9, 9, 3), (10, 2, 2)]
PRODUITS = [(1, 'Rustic Paper Wallet', 29.46), (2, 'Small Marble Shoes', 70.08), (3, 'Synergistic Granite Chair', 35.39),
            (4, 'Enormous Aluminum Shirt', 73.99), (5, 'Enormous Marble Wallet', 82.75), (6, 'Small Marble Hat', 64.96),
            (7, 'Aerodynamic Linen Coat', 98.82), (8, 'Enormous Steel Watch', 65.89), (9, 'Practical Bronze Computer', 58.31),
            (10, 'Mediocre Wooden Table', 31.79)]
NOMS_COLONNES = {('commandes', 'id_commande'): 'ID commande', ('commandes', 'id_produit'): 'ID produit',
                 ('commandes', 'quantité'): 'Quantité', ('produits', 'id_produit'): 'ID produit',
                 ('produits', 'nom'): 'Nom', ('produits', 'prix'): 'Prix'}
# question SQL déjà enregistrée dans l'original (« Orders + Products JOIN SQL »)
NOM_SQL = 'Commandes + Produits, jointure SQL'
SQL = """SELECT
  Commandes.id_commande,
  Commandes.id_produit,
  Commandes.quantité,
  Produits.prix * Commandes.quantité AS total,
  Produits.nom

FROM
  Commandes

LEFT JOIN Produits ON Commandes.id_produit = Produits.id_produit"""

if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card?f=all'):
        if c['id'] != ids['sql'] and c.get('database_id') == ids['db']:
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

# 0. nombres au format français (« 29,46 »)
api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "}}})

# 1. PostgreSQL (conteneur frère, réseau hôte) + tables
if subprocess.run(['docker', 'inspect', PG], capture_output=True).returncode:
    subprocess.run(['docker', 'run', '-d', '--name', PG, '--network', 'host', '-e', 'POSTGRES_PASSWORD=test', '-e', 'POSTGRES_DB=test',
                    '-e', f'PGPORT={PORT}', 'mirror.gcr.io/library/postgres:16-alpine'], check=True)
subprocess.run(['docker', 'start', PG], capture_output=True)
while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)
time.sleep(2)
sql = ("DROP TABLE IF EXISTS commandes, produits;"
       "CREATE TABLE commandes (id_commande integer, id_produit integer, quantité integer);"
       "CREATE TABLE produits (id_produit integer, nom text, prix numeric(10,2));"
       "INSERT INTO commandes VALUES " + ",".join(f"({a},{b},{c})" for a, b, c in COMMANDES) + ";"
       "INSERT INTO produits VALUES " + ",".join(f"({a},'{b}',{c})" for a, b, c in PRODUITS) + ";")
subprocess.run(['docker', 'exec', PG, 'psql', '-q', '-U', 'postgres', '-p', str(PORT), '-d', 'test', '-c', sql], check=True)
# lignes du résultat dans l'ordre des commandes, comme dans l'original (requête sans ORDER BY) : boucle imbriquée
for opt in ('enable_hashjoin', 'enable_mergejoin'):
    subprocess.run(['docker', 'exec', PG, 'psql', '-q', '-U', 'postgres', '-p', str(PORT), '-d', 'test', '-c',
                    f'ALTER DATABASE test SET {opt} = off'], check=True)
subprocess.run(['docker', 'restart', PG], capture_output=True)   # coupe les connexions déjà ouvertes par Metabase
while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)
time.sleep(2)

# 2. base Metabase « test »
db = next((d for d in api('GET', '/database')['data'] if d['name'] == 'test'), None)
if not db:
    db = api('POST', '/database', {"engine": "postgres", "name": "test", "details": {"host": "localhost", "port": PORT,
             "dbname": "test", "user": "postgres", "password": "test", "ssl": False}, "is_full_sync": True})
api('POST', f"/database/{db['id']}/sync_schema")
for i in range(60):
    tables = {t['name']: t for t in api('GET', f"/database/{db['id']}/metadata")['tables']}
    if {'commandes', 'produits'} <= set(tables) and all(len(tables[n]['fields']) == 3 for n in ('commandes', 'produits')): break
    time.sleep(2)
else:
    sys.exit('synchronisation de la base « test » trop longue')
# noms affichés et types (clés primaires, mais aucune clé étrangère : jointure choisie à la main, comme dans l'original)
for n, t in tables.items():
    for f in t['fields']:
        nom = NOMS_COLONNES.get((n, f['name']))
        if nom:
            st = {'nom': 'type/Name'}.get(f['name'])
            if (n, f['name']) in (('commandes', 'id_commande'), ('produits', 'id_produit')): st = 'type/PK'   # pastilles d'ID, comme l'original
            api('PUT', f"/field/{f['id']}", {"display_name": nom, "semantic_type": st})
api('POST', f"/database/{db['id']}/rescan_values")

# 3. question SQL enregistrée (dans « Nos analyses »)
old = [c for c in api('GET', '/card?f=all') if c['name'] == NOM_SQL]
for c in old: api('DELETE', f"/card/{c['id']}")
q = api('POST', '/card', {"name": NOM_SQL, "display": "table", "visualization_settings": {}, "collection_id": None,
        "dataset_query": {"database": db['id'], "type": "native", "native": {"query": SQL, "template-tags": {}}}})
api('POST', '/search/force-reindex', {})
json.dump({"db": db['id'], "commandes": tables['commandes']['id'], "produits": tables['produits']['id'], "sql": q['id'],
           "champs": {f"{n}.{f['name']}": f['id'] for n, t in tables.items() for f in t['fields']}}, open(ids_path, 'w'))
print('ok', open(ids_path).read())
