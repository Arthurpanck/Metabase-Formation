#!/usr/bin/env python3
"""Données propres à CETTE vidéo (017, « New in Metabase 54: Custom expression UI and new functions »).

L'original part d'une question neuve, éditeur de requêtes, sur la table « Followers » (colonnes Date, Followers)
d'une base PostgreSQL « Matt's Supabase ». On la refait en local, avec des noms traduits :
  - conteneur PostgreSQL frère `supapg` (réseau hôte, port 5434), table public.followers (date, followers) ;
  - base Metabase « Supabase de Matt », table affichée « Abonnés », colonnes affichées « Date » et « Abonnés ».
Valeurs : 90 jours d'abonnés, avec des jours > 200 (« Content ») et < 10 (« Triste ») pour que le case() ait du sens.

  python3 preparer_donnees.py            # conteneur + base + noms traduits -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions éventuellement enregistrées
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, math, os, subprocess, sys, time, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
PG, PORT, NOM_DB = 'supapg', 5434, 'Supabase de Matt'

def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t

if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card?f=all'):
        if c.get('database_id') == ids['db']:
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

# 1. PostgreSQL + table followers
if subprocess.run(['docker', 'inspect', PG], capture_output=True).returncode:
    subprocess.run(['docker', 'run', '-d', '--name', PG, '--network', 'host', '-e', 'POSTGRES_PASSWORD=supa', '-e', 'POSTGRES_DB=supabase',
                    '-e', f'PGPORT={PORT}', 'mirror.gcr.io/library/postgres:16-alpine'], check=True)
subprocess.run(['docker', 'start', PG], capture_output=True)
while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)
time.sleep(2)
valeurs = []
for i in range(90):  # courbe régulière, quelques pics > 200 et creux < 10
    v = 90 + 80 * math.sin(i / 6.0) + 40 * math.sin(i / 2.3)
    if i % 17 == 5: v = 240 + i
    if i % 13 == 9: v = 4 + i % 5
    valeurs.append(max(1, int(v)))
sql = ("DROP TABLE IF EXISTS followers; CREATE TABLE followers (date date NOT NULL, followers integer NOT NULL);"
       "INSERT INTO followers VALUES " + ",".join(f"(DATE '2025-01-01' + {i}, {v})" for i, v in enumerate(valeurs)) + ";")
subprocess.run(['docker', 'exec', PG, 'psql', '-q', '-p', str(PORT), '-U', 'postgres', '-d', 'supabase', '-c', sql], check=True)

# 2. base Metabase
db = next((d for d in api('GET', '/database')['data'] if d['name'] == NOM_DB), None)
if not db:
    db = api('POST', '/database', {"engine": "postgres", "name": NOM_DB, "details": {"host": "localhost", "port": PORT,
             "dbname": "supabase", "user": "postgres", "password": "supa", "ssl": False}, "is_full_sync": True})
api('POST', f"/database/{db['id']}/sync_schema")
for _ in range(60):
    tables = [t for t in api('GET', f"/database/{db['id']}/metadata")['tables'] if t['name'] == 'followers']
    if tables and len(tables[0]['fields']) == 2: break
    time.sleep(2)
table = tables[0]

# 3. noms affichés traduits
api('PUT', f"/table/{table['id']}", {"display_name": "Abonnés"})
for f in table['fields']:
    api('PUT', f"/field/{f['id']}", {"display_name": {"date": "Date", "followers": "Abonnés"}[f['name']]})
champs = {f['name']: f['id'] for f in table['fields']}
api('POST', '/search/force-reindex', {})
json.dump({"db": db['id'], "table": table['id'], "champs": champs}, open(ids_path, 'w'))
print('ok', open(ids_path).read())
