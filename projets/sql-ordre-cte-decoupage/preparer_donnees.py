#!/usr/bin/env python3
"""Données de « Comprendre une requête SQL : ordre des clauses, CTE, découpage » (création originale).

La base d'exemple de la 0.65 est en SQLite, qui accepte un alias du SELECT dans WHERE (extension propre à SQLite) et dont
le bouton de formatage ne fait rien. Pour montrer le comportement standard (erreur « column … does not exist »), on recopie les
8 tables de la base d'exemple (mêmes lignes, mêmes dates) dans un PostgreSQL local (conteneur `samplepg`, port 5435),
avec clés primaires/étrangères et types sémantiques recopiés, et on l'ajoute à Metabase sous le nom « Sample Database ».
La base d'exemple SQLite est retirée pour éviter deux « Sample Database ».

  python3 preparer_donnees.py            # conteneur Postgres + tables + base Metabase + questions -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions créées par une prise,
                                         # remet les questions de départ dans leur état d'origine
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import csv, io, json, os, subprocess, sys, time, urllib.parse, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(RACINE, 'outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
PG, PORT = 'samplepg', 5435
DONNEES = os.path.join(RACINE, 'travail/sql-ordre-cte-decoupage/donnees')
TABLES = ['ACCOUNTS', 'ANALYTIC_EVENTS', 'FEEDBACK', 'INVOICES', 'PEOPLE', 'PRODUCTS', 'ORDERS', 'REVIEWS']
PGTYPE = {'type/BigInteger': 'bigint', 'type/Integer': 'integer', 'type/Float': 'double precision', 'type/Text': 'text',
          'type/DateTime': 'timestamp', 'type/Date': 'date', 'type/Boolean': 'boolean'}


def api(m, p, b=None, raw=None, ctype='application/json'):
    data = raw if raw is not None else (json.dumps(b).encode() if b is not None else None)
    r = urllib.request.Request(base + '/api' + p, method=m, data=data, headers={'X-Metabase-Session': sid, 'Content-Type': ctype})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


SQL_DEPENSES = "SELECT user_id, COUNT(*) AS commandes, SUM(total) AS depense\nFROM orders\nGROUP BY user_id"


def questions(ids):
    """Format français des nombres et dates ; deux questions de départ (recréées à chaque --reset) :
    - q_graphique : question de l'éditeur graphique (Orders, Product → Rating ≥ 4, Somme de Total par Product → Category,
      tri décroissant), ouverte au début pour « Afficher le SQL » ;
    - q_depenses : question SQL « Dépenses par client », réutilisée à la fin avec {{#id}}."""
    api('PUT', '/setting/custom-formatting', {"value": {
        "type/Temporal": {"date_style": "D MMMM, YYYY", "date_abbreviate": False, "time_style": "HH:mm"},
        "type/Number": {"number_separators": ", "}}})
    ch = ids['champs']
    fk = {"source-field": ch['ORDERS.PRODUCT_ID']}
    mbql = {"database": ids['db'], "type": "query", "query": {
        "source-table": ids['tables']['orders'],
        "filter": [">=", ["field", ch['PRODUCTS.RATING'], fk], 4],
        "aggregation": [["sum", ["field", ch['ORDERS.TOTAL'], None]]],
        "breakout": [["field", ch['PRODUCTS.CATEGORY'], fk]],
        "order-by": [["desc", ["aggregation", 0]]]}}
    g = api('POST', '/card', {"name": "Chiffre d'affaires des produits bien notés", "dataset_query": mbql, "display": "table",
                              "visualization_settings": {}, "collection_id": None})
    d = api('POST', '/card', {"name": "Dépenses par client", "dataset_query": {"database": ids['db'], "type": "native",
                              "native": {"query": SQL_DEPENSES, "template-tags": {}}}, "display": "table",
                              "visualization_settings": {}, "collection_id": None})
    return {"q_graphique": g['id'], "q_depenses": d['id']}


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card?f=all'):
        if c.get('database_id') == ids['db']:
            api('DELETE', f"/card/{c['id']}")
    sys.path.insert(0, HERE)
    ids.update(questions(ids))
    json.dump(ids, open(ids_path, 'w'), indent=1)
    print('reset ok', {k: v for k, v in ids.items() if k.startswith('q')}); sys.exit()

# 1. export des tables de la base d'exemple (avant de la retirer)
os.makedirs(DONNEES, exist_ok=True)
ex = next((d for d in api('GET', '/database')['data'] if d.get('is_sample')), None)
meta_path = os.path.join(DONNEES, 'metadata.json')
if ex:
    meta = api('GET', f"/database/{ex['id']}/metadata")
    json.dump(meta, open(meta_path, 'w'))
    for t in TABLES:
        f = os.path.join(DONNEES, t + '.csv')
        if not os.path.exists(f):
            q = json.dumps({"database": ex['id'], "type": "native", "native": {"query": f"select * from {t} order by id"}})
            raw = urllib.parse.urlencode({'query': q, 'format_rows': 'false'}).encode()
            open(f, 'w').write(api('POST', '/dataset/csv', raw=raw, ctype='application/x-www-form-urlencoded'))
meta = json.load(open(meta_path))
MT = {t['name']: t for t in meta['tables']}
FID = {f['id']: (t['name'], f['name']) for t in meta['tables'] for f in t['fields']}

# 2. PostgreSQL (conteneur frère, réseau hôte)
if subprocess.run(['docker', 'inspect', PG], capture_output=True).returncode:
    subprocess.run(['docker', 'run', '-d', '--name', PG, '--network', 'host', '-e', 'POSTGRES_PASSWORD=exemple', '-e', 'POSTGRES_DB=exemple',
                    '-e', f'PGPORT={PORT}', 'mirror.gcr.io/library/postgres:16-alpine'], check=True)
subprocess.run(['docker', 'start', PG], capture_output=True)
while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)
time.sleep(2)


def psql(sql, stdin=None):
    return subprocess.run(['docker', 'exec', '-i', PG, 'psql', '-q', '-t', '-A', '-v', 'ON_ERROR_STOP=1', '-p', str(PORT), '-U', 'postgres',
                           '-d', 'exemple', '-c', sql], input=stdin, capture_output=True, text=True, check=True).stdout


for t in TABLES:
    cols = []
    for f in sorted(MT[t]['fields'], key=lambda f: f.get('database_position', 0)):
        c = f"{f['name'].lower()} {PGTYPE.get(f['base_type'], 'text')}"
        if f.get('semantic_type') == 'type/PK': c += ' PRIMARY KEY'
        cols.append(c)
    psql(f"CREATE TABLE IF NOT EXISTS {t.lower()} ({', '.join(cols)})")
    if psql(f"SELECT count(*) FROM {t.lower()}").strip() == '0':
        lignes = list(csv.reader(open(os.path.join(DONNEES, t + '.csv'))))
        en_tete, corps = lignes[0], lignes[1:]
        types = {f['name']: f['base_type'] for f in MT[t]['fields']}
        sortie = io.StringIO(); w = csv.writer(sortie)
        for l in corps:
            w.writerow([{'1': 't', '0': 'f', 'true': 't', 'false': 'f'}.get(v, v) if types.get(en_tete[i]) == 'type/Boolean' else v
                        for i, v in enumerate(l)])
        psql(f"COPY {t.lower()} ({', '.join(h.lower() for h in en_tete)}) FROM STDIN WITH (FORMAT csv)", stdin=sortie.getvalue())
for t in TABLES:   # clés étrangères (après le chargement de toutes les tables)
    for f in MT[t]['fields']:
        if f.get('semantic_type') == 'type/FK' and f.get('fk_target_field_id') in FID:
            tt, cc = FID[f['fk_target_field_id']]
            n = f"fk_{t}_{f['name']}".lower()
            if not psql(f"SELECT 1 FROM pg_constraint WHERE conname = '{n}'").strip():
                psql(f"ALTER TABLE {t.lower()} ADD CONSTRAINT {n} FOREIGN KEY ({f['name'].lower()}) REFERENCES {tt.lower()}({cc.lower()})")
print('postgres :', psql("SELECT (SELECT count(*) FROM products), (SELECT count(*) FROM orders), (SELECT count(*) FROM people)").split())

# 3. base Metabase « Sample Database » (Postgres) ; retrait de la base d'exemple SQLite
if ex:
    api('DELETE', f"/database/{ex['id']}")
db = next((d for d in api('GET', '/database')['data'] if d['engine'] == 'postgres' and d['details'].get('port') == PORT), None)
if not db:
    db = api('POST', '/database', {"engine": "postgres", "name": "Sample Database", "details": {"host": "localhost", "port": PORT,
             "dbname": "exemple", "user": "postgres", "password": "exemple", "ssl": False}, "is_full_sync": True})
for i in range(90):
    tables = api('GET', f"/database/{db['id']}/metadata")['tables']
    if len(tables) >= len(TABLES) and all(t.get('initial_sync_status') == 'complete' for t in tables): break
    time.sleep(2)
champs = {(t['name'].upper(), f['name'].upper()): f for t in tables for f in t['fields']}
for t in TABLES:   # mêmes métadonnées que la base d'exemple (types sémantiques, clés étrangères)
    for f in MT[t]['fields']:
        nf = champs.get((t, f['name']))
        if not nf: continue
        corps = {}
        if f.get('semantic_type') != nf.get('semantic_type'): corps['semantic_type'] = f.get('semantic_type')
        if f.get('semantic_type') == 'type/FK' and f.get('fk_target_field_id') in FID:
            cible = champs.get(FID[f['fk_target_field_id']])
            if cible and nf.get('fk_target_field_id') != cible['id']: corps['fk_target_field_id'] = cible['id']
        if corps: api('PUT', f"/field/{nf['id']}", corps)
api('POST', f"/database/{db['id']}/rescan_values", {})
T = {t['name']: t['id'] for t in tables}
ids = {"db": db['id'], "tables": T, "champs": {f"{t}.{c}": f['id'] for (t, c), f in champs.items()}}
sys.path.insert(0, HERE)
time.sleep(5)
ids.update(questions(ids))
api('POST', '/search/force-reindex', {})
json.dump(ids, open(ids_path, 'w'), indent=1)
print('ok', {k: v for k, v in ids.items() if k.startswith('q')})
