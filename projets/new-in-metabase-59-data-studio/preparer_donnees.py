#!/usr/bin/env python3
"""Données propres à CETTE vidéo (054, « New in Metabase 59: Data studio »).

L'original montre un entrepôt PostgreSQL « Our Wonderful Data Warehouse » (les 8 tables de la base d'exemple :
Accounts, Analytic Events, Feedback, Invoices, Orders, People, Products, Reviews) à côté de la « Sample Database »,
des transformations qui écrivent des tables dans cet entrepôt, un glossaire, des segments et des mesures.
On recopie les 8 tables de la base d'exemple SQLite, telles quelles, dans un PostgreSQL local (conteneur `dwpg`,
port 5436), ajouté à Metabase sous un nom traduit ; la base d'exemple reste en place (elle est visible dans l'original).

  python3 preparer_donnees.py            # conteneur Postgres + tables + base Metabase + objets -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : remet les objets de départ
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import csv, io, json, os, subprocess, sys, time, urllib.parse, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(RACINE, 'outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
PG, PORT = 'dwpg', 5436
DONNEES = os.path.join(RACINE, 'travail/new-in-metabase-59-data-studio/donnees')
NOM_ENTREPOT = "Notre merveilleux entrepôt de données"


def api(m, p, b=None, raw=None, ctype='application/json'):
    data = raw if raw is not None else (json.dumps(b).encode() if b is not None else None)
    r = urllib.request.Request(base + '/api' + p, method=m, data=data, headers={'X-Metabase-Session': sid, 'Content-Type': ctype})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{m} {p} -> {e.code} {e.read().decode()[:400]}")


def psql(sql, stdin=None):
    return subprocess.run(['docker', 'exec', '-i', PG, 'psql', '-q', '-t', '-A', '-v', 'ON_ERROR_STOP=1', '-p', str(PORT), '-U', 'postgres',
                           '-d', 'entrepot', '-c', sql], input=stdin, capture_output=True, text=True, check=True).stdout


def postgres():
    if subprocess.run(['docker', 'inspect', PG], capture_output=True).returncode:
        subprocess.run(['docker', 'run', '-d', '--name', PG, '--network', 'host', '-e', 'POSTGRES_PASSWORD=entrepot', '-e', 'POSTGRES_DB=entrepot',
                        '-e', f'PGPORT={PORT}', '-e', 'TZ=UTC', 'mirror.gcr.io/library/postgres:16-alpine'], check=True)
    subprocess.run(['docker', 'start', PG], capture_output=True)
    while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)
    time.sleep(2)


if __name__ == '__main__' and '--reset' not in sys.argv:
    # 1. export des tables de la base d'exemple SQLite + types des colonnes
    os.makedirs(DONNEES, exist_ok=True)
    ech = next((d for d in api('GET', '/database')['data'] if d.get('is_sample')), None)
    schema_f = os.path.join(DONNEES, 'schema.json')
    if not os.path.exists(schema_f):
        meta = api('GET', f"/database/{ech['id']}/metadata")
        schema = {t['name']: [(f['name'], f['base_type']) for f in sorted(t['fields'], key=lambda f: f.get('position', 0))] for t in meta['tables']}
        json.dump(schema, open(schema_f, 'w'))
    schema = json.load(open(schema_f))
    for t in schema:
        f = os.path.join(DONNEES, t + '.csv')
        if not os.path.exists(f):
            cols = ', '.join(c for c, _ in schema[t])
            q = json.dumps({"database": ech['id'], "type": "native", "native": {"query": f"select {cols} from {t} order by id"}})
            raw = urllib.parse.urlencode({'query': q, 'format_rows': 'false'}).encode()
            open(f, 'w').write(api('POST', '/dataset/csv', raw=raw, ctype='application/x-www-form-urlencoded'))

    # 2. PostgreSQL (conteneur frère, réseau hôte)
    postgres()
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
    print('postgres :', {t.lower(): psql(f"SELECT count(*) FROM {t.lower()}").strip() for t in schema})

    # 3. base Metabase (Postgres)
    db = next((d for d in api('GET', '/database')['data'] if d['engine'] == 'postgres' and d['details'].get('port') == PORT), None)
    if not db:
        db = api('POST', '/database', {"engine": "postgres", "name": NOM_ENTREPOT, "details": {"host": "localhost", "port": PORT,
                 "dbname": "entrepot", "user": "postgres", "password": "entrepot", "ssl": False}, "is_full_sync": True})
    for i in range(90):
        tables = api('GET', f"/database/{db['id']}/metadata")['tables']
        if len(tables) >= len(schema) and all(t.get('initial_sync_status') == 'complete' for t in tables): break
        time.sleep(2)
    ids = {"db": db['id'], "sample": ech['id'], "tables": {t['name']: t['id'] for t in tables}}
    json.dump(ids, open(ids_path, 'w'), indent=1)
    print('ok', ids)
