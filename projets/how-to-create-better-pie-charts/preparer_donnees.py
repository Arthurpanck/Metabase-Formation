#!/usr/bin/env python3
"""Données propres à CETTE vidéo (011, camemberts) : la table importée « Taco Shop Orders » de l'original.

L'original travaille sur un CSV importé (« Taco Shop Orders », colonnes Menu Items / Orders, 10 lignes, total 20 600)
rangé dans la collection « Taco Shop » de « Our analytics ». On refait un VRAI import CSV par Metabase :
  - base PostgreSQL locale (conteneur docker `tacopg`, port 5433), ajoutée à Metabase sous le nom « Taco Shop »
    et choisie comme base des imports (Metabase ne sait pas importer dans la base d'exemple) ;
  - collection « Taco Shop » ; import de « Commandes Taco Shop.csv » (colonnes « Plat », « Commandes ») dedans.
Les noms de plats restent ceux de l'original (noms propres de la carte).

  python3 preparer_donnees.py            # conteneur Postgres + base + collection + import -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions créées par la prise précédente
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, subprocess, sys, time, urllib.request, uuid
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
PG, PORT = 'tacopg', 5433

def api(m, p, b=None, raw=None, ctype='application/json'):
    data = raw if raw is not None else (json.dumps(b).encode() if b is not None else None)
    r = urllib.request.Request(base + '/api' + p, method=m, data=data, headers={'X-Metabase-Session': sid, 'Content-Type': ctype})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t

# valeurs de l'original (tableau « Showing 10 rows », légende, infobulles), ordre alphabétique comme dans l'original
LIGNES = [("Adobada Taco", 400), ("Breakfast Burrito", 500), ("California Burrito", 10000), ("Carne Asada Burrito", 600),
          ("Carne Asada Fries", 7000), ("Carnitas Taco", 300), ("Fish Taco", 250), ("Menudo", 150), ("Quesabirria", 200),
          ("Rolled Tacos", 1200)]
NOM_CSV = 'Commandes Taco Shop.csv'

if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card?f=all'):
        if c['id'] != ids['modele'] and c.get('type') != 'model' and c.get('database_id') == ids['db']:
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

# 0. nombres au format français (« 10 000 », « 48,54 % »)
api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "}}})

# 1. PostgreSQL (conteneur frère, réseau hôte)
if subprocess.run(['docker', 'inspect', PG], capture_output=True).returncode:
    subprocess.run(['docker', 'run', '-d', '--name', PG, '--network', 'host', '-e', 'POSTGRES_PASSWORD=taco', '-e', 'POSTGRES_DB=tacos',
                    '-e', f'PGPORT={PORT}', 'mirror.gcr.io/library/postgres:16-alpine'], check=True)
subprocess.run(['docker', 'start', PG], capture_output=True)
while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)

# 2. base Metabase « Taco Shop » + imports activés vers elle
db = next((d for d in api('GET', '/database')['data'] if d['name'] == 'Taco Shop'), None)
if not db:
    db = api('POST', '/database', {"engine": "postgres", "name": "Taco Shop", "details": {"host": "localhost", "port": PORT,
             "dbname": "tacos", "user": "postgres", "password": "taco", "ssl": False}, "is_full_sync": True})
api('PUT', '/setting/uploads-settings', {"value": {"db_id": db['id'], "schema_name": "public", "table_prefix": None}})

# 3. collection « Taco Shop » dans « Nos analyses »
col = next((c for c in api('GET', '/collection') if c.get('name') == 'Taco Shop' and not c.get('archived')), None)
if not col:
    col = api('POST', '/collection', {"name": "Taco Shop", "parent_id": None})

# 4. import CSV (multipart) -> table + modèle « Commandes Taco Shop »
csv = "Plat,Commandes\n" + "".join(f"{n},{v}\n" for n, v in LIGNES)
b = uuid.uuid4().hex
corps = (f"--{b}\r\nContent-Disposition: form-data; name=\"collection_id\"\r\n\r\n{col['id']}\r\n"
         f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{NOM_CSV}\"\r\nContent-Type: text/csv\r\n\r\n{csv}\r\n--{b}--\r\n").encode()
modele = next((c for c in api('GET', f"/collection/{col['id']}/items")['data'] if c['name'].startswith('Commandes Taco Shop')), None)
if not modele:
    r = api('POST', '/upload/csv', raw=corps, ctype=f'multipart/form-data; boundary={b}')
    print('import :', r)
    modele = next(c for c in api('GET', f"/collection/{col['id']}/items")['data'] if c['name'].startswith('Commandes Taco Shop'))
api('POST', '/search/force-reindex', {})
json.dump({"db": db['id'], "collection": col['id'], "modele": modele['id'], "modele_type": modele.get('model')}, open(ids_path, 'w'))
print('ok', open(ids_path).read())
