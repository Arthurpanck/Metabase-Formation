#!/usr/bin/env python3
"""Données propres à CETTE vidéo (042, paramètres SQL et filtres).

L'original écrit du SQL pour la base d'exemple H2 de l'époque : `date_trunc('week', created_at)` et
`cast(created_at as date) = {{created}}`. En 0.65, la base d'exemple est en **SQLite** : `date_trunc` n'existe pas et
`cast(... as date)` donne l'année (nombre), la démonstration finale (3 comptes le 3 novembre 2024) serait impossible.
On recopie donc les 8 tables de la base d'exemple, telles quelles (mêmes lignes, mêmes dates), dans un PostgreSQL
local (conteneur `sqlpg`, port 5435), ajouté à Metabase sous le nom « Sample Database » ; la base SQLite est retirée.
Le SQL de l'original s'exécute alors à l'identique (seule différence visible : noms de colonnes en minuscules).

Questions SQL créées dans « Nos analyses » (noms traduits) :
  « Nombre hebdomadaire de comptes par offre » (Weekly Count of Accounts by Plan) et « Comptes par offre » (Accounts by plan).

  python3 preparer_donnees.py            # conteneur Postgres + tables + base Metabase + questions -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions en trop, remet les deux questions
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import csv, io, json, os, subprocess, sys, time, urllib.parse, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(RACINE, 'outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
PG, PORT = 'sqlpg', 5435
DONNEES = os.path.join(RACINE, 'travail/sql-parameters-and-filters/donnees')

SQL_HEBDO = ("SELECT\n  plan,\n  date_trunc ('week', created_at) AS created_week,\n  count(*)\nFROM\n  accounts\n"
             "GROUP BY\n  plan,\n  created_week;")
SQL_COMPTES = "SELECT\n  *\nFROM\n  accounts\n"
QUESTIONS = [("hebdo", "Nombre hebdomadaire de comptes par offre", SQL_HEBDO),
             ("comptes", "Comptes par offre", SQL_COMPTES)]


def api(m, p, b=None, raw=None, ctype='application/json'):
    data = raw if raw is not None else (json.dumps(b).encode() if b is not None else None)
    r = urllib.request.Request(base + '/api' + p, method=m, data=data, headers={'X-Metabase-Session': sid, 'Content-Type': ctype})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


def questions(db):
    """(re)crée les deux questions SQL de départ, identiques à l'original, dans « Nos analyses »"""
    out = {}
    for c in api('GET', '/card?f=all'):
        if c.get('database_id') == db and not c.get('archived'):
            api('DELETE', f"/card/{c['id']}")
    for cle, nom, sql in QUESTIONS:
        c = api('POST', '/card', {"name": nom, "collection_id": None, "display": "table", "visualization_settings": {},
                                  "dataset_query": {"database": db, "type": "native", "native": {"query": sql, "template-tags": {}}}})
        out[cle] = c['id']
    return out


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    ids.update(questions(ids['db']))
    json.dump(ids, open(ids_path, 'w'), indent=1)
    print('reset ok', ids); sys.exit()

# 1. export des tables de la base d'exemple SQLite (avant de la retirer) + types des colonnes
os.makedirs(DONNEES, exist_ok=True)
ech = next((d for d in api('GET', '/database')['data'] if d.get('is_sample')), None)
schema_f = os.path.join(DONNEES, 'schema.json')
if ech:
    meta = api('GET', f"/database/{ech['id']}/metadata")
    schema = {t['name']: [(f['name'], f['base_type']) for f in sorted(t['fields'], key=lambda f: f.get('position', 0))] for t in meta['tables']}
    json.dump(schema, open(schema_f, 'w'))
    for t in schema:
        f = os.path.join(DONNEES, t + '.csv')
        if not os.path.exists(f):
            cols = ', '.join(c for c, _ in schema[t])
            q = json.dumps({"database": ech['id'], "type": "native", "native": {"query": f"select {cols} from {t} order by id"}})
            raw = urllib.parse.urlencode({'query': q, 'format_rows': 'false'}).encode()
            open(f, 'w').write(api('POST', '/dataset/csv', raw=raw, ctype='application/x-www-form-urlencoded'))
schema = json.load(open(schema_f))

# 2. PostgreSQL (conteneur frère, réseau hôte)
if subprocess.run(['docker', 'inspect', PG], capture_output=True).returncode:
    subprocess.run(['docker', 'run', '-d', '--name', PG, '--network', 'host', '-e', 'POSTGRES_PASSWORD=exemple', '-e', 'POSTGRES_DB=exemple',
                    '-e', f'PGPORT={PORT}', '-e', 'TZ=UTC', 'mirror.gcr.io/library/postgres:16-alpine'], check=True)
subprocess.run(['docker', 'start', PG], capture_output=True)
while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)
time.sleep(2)


def psql(sql, stdin=None):
    return subprocess.run(['docker', 'exec', '-i', PG, 'psql', '-q', '-t', '-A', '-v', 'ON_ERROR_STOP=1', '-p', str(PORT), '-U', 'postgres', '-d', 'exemple', '-c', sql],
                          input=stdin, capture_output=True, text=True, check=True).stdout


TYPES = {'type/BigInteger': 'bigint', 'type/Integer': 'integer', 'type/Text': 'text', 'type/DateTime': 'timestamp',
         'type/DateTimeWithLocalTZ': 'timestamp', 'type/Date': 'date', 'type/Float': 'double precision', 'type/Decimal': 'numeric',
         'type/Boolean': 'boolean'}
for t, cols in schema.items():
    tl = t.lower()
    psql(f"CREATE TABLE IF NOT EXISTS {tl} (" + ', '.join(f"{c.lower()} {TYPES.get(b, 'text')}" + (' PRIMARY KEY' if c == 'ID' else '')
                                                      for c, b in cols) + ")")
    if psql(f"SELECT count(*) FROM {tl}").strip() == '0':
        lignes = list(csv.reader(open(os.path.join(DONNEES, t + '.csv'))))
        bools = {i for i, (c, b) in enumerate(cols) if b == 'type/Boolean'}
        sortie = io.StringIO(); w = csv.writer(sortie)
        for l in lignes[1:]:
            w.writerow([{'1': 't', '0': 'f', 'true': 't', 'false': 'f'}.get(v, v) if i in bools else v for i, v in enumerate(l)])
        psql(f"COPY {tl} FROM STDIN WITH (FORMAT csv)", stdin=sortie.getvalue())
# GROUP BY sans ORDER BY : agrégation triée (comme H2 dans l'original : Basic, semaines croissantes) et non par hachage ;
# Metabase garde ses connexions ouvertes, d'où le redémarrage du conteneur (PIÈGES v22)
if psql("SELECT setting FROM pg_settings WHERE name = 'enable_hashagg'").strip() == 'on':
    psql("ALTER DATABASE exemple SET enable_hashagg = off")
    subprocess.run(['docker', 'restart', PG], capture_output=True)
    while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)
    time.sleep(2)
print('postgres :', {t.lower(): psql(f"SELECT count(*) FROM {t.lower()}").strip() for t in schema})

# 3. base Metabase « Sample Database » (Postgres) ; retrait de la base d'exemple SQLite
if ech:
    api('DELETE', f"/database/{ech['id']}")
db = next((d for d in api('GET', '/database')['data'] if d['engine'] == 'postgres' and d['details'].get('port') == PORT), None)
if not db:
    db = api('POST', '/database', {"engine": "postgres", "name": "Sample Database", "details": {"host": "localhost", "port": PORT,
             "dbname": "exemple", "user": "postgres", "password": "exemple", "ssl": False}, "is_full_sync": True})
for i in range(90):
    tables = api('GET', f"/database/{db['id']}/metadata")['tables']
    if len(tables) >= len(schema) and all(t.get('initial_sync_status') == 'complete' for t in tables): break
    time.sleep(2)
T = {t['name']: t for t in tables}
champs = {(t['name'], f['name']): f for t in tables for f in t['fields']}
# créé le : horodatage de création, comme dans la base d'exemple (fiche « Référence des données »)
api('PUT', f"/field/{champs[('accounts', 'created_at')]['id']}", {"semantic_type": "type/CreationTimestamp"})
api('PUT', f"/field/{champs[('accounts', 'email')]['id']}", {"semantic_type": "type/Email"})
api('POST', f"/database/{db['id']}/rescan_values", {})
ids = {"db": db['id'], "accounts": T['accounts']['id'], "champs": {f"{t}.{c}": f['id'] for (t, c), f in champs.items() if t == 'accounts'}}
ids.update(questions(db['id']))
api('POST', '/search/force-reindex', {})
json.dump(ids, open(ids_path, 'w'), indent=1)
print('ok', ids['db'], ids['hebdo'], ids['comptes'], sorted(T))
