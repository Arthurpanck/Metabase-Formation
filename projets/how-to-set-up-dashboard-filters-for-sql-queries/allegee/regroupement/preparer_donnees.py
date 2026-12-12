#!/usr/bin/env python3
"""Données de la section « Regroupement temporel » ajoutée à « Relier un filtre de tableau de bord à une question SQL »
(Avancé 07, session C3). Metabase actuel (0.65.9.x) en français.
La copie PostgreSQL de la base d'exemple vient de projets/new-in-metabase-56-time-grouping-parameters-in-sql (même code) :
avec SQLite, la variable « Regroupement temporel » produit DATE(…, 'start of month') de type TEXTE, donc pas d'axe de
temps ; sous PostgreSQL, date_trunc renvoie un horodatage.
Objets de départ :
  - question SQL « Commandes par période » (variable {{periode}} de type « Regroupement temporel » associée à
    Orders → Created At, valeur par défaut « Mois », courbe) ;
  - tableau de bord « Suivi des commandes » qui la contient, sans filtre.
  python3 preparer_donnees.py            # conteneur Postgres + tables + base Metabase + objets -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : recrée la question et le tableau de bord (sans filtre)
Nécessite ../../../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import csv, io, json, os, subprocess, sys, time, urllib.parse, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../../../..'))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(RACINE, 'outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
PG, PORT = 'samplepg', 5435
DONNEES = os.path.join(RACINE, 'travail/c3/donnees')
TABLES = ['ACCOUNTS', 'ANALYTIC_EVENTS', 'FEEDBACK', 'INVOICES', 'PEOPLE', 'PRODUCTS', 'ORDERS', 'REVIEWS']
PGTYPE = {'type/BigInteger': 'bigint', 'type/Integer': 'integer', 'type/Float': 'double precision', 'type/Text': 'text',
          'type/DateTime': 'timestamp', 'type/Date': 'date', 'type/Boolean': 'boolean'}


def api(m, p, b=None, raw=None, ctype='application/json'):
    data = raw if raw is not None else (json.dumps(b).encode() if b is not None else None)
    r = urllib.request.Request(base + '/api' + p, method=m, data=data, headers={'X-Metabase-Session': sid, 'Content-Type': ctype})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


SQL = "SELECT\n  {{periode}} AS periode,\n  count(*) AS commandes\nFROM\n  orders\nGROUP BY\n  {{periode}}\nORDER BY\n  periode"
TAG_ID = "c3c3c3c3-0007-4c3b-9a1e-000000000007"
PARAM_ID = "c3c3c3c3-0007-4c3b-9a1e-0000000000d0"


def questions(ids):
    """question SQL + tableau de bord sans filtre (le filtre est ajouté pendant la prise)"""
    tag = {"id": TAG_ID, "name": "periode", "display-name": "Période", "type": "temporal-unit",
           "dimension": ["field", ids['champs']['ORDERS.CREATED_AT'], None], "default": "month"}
    q = api('POST', '/card', {"name": "Commandes par période", "display": "line", "collection_id": None,
             "visualization_settings": {"graph.dimensions": ["periode"], "graph.metrics": ["commandes"],
                                        "graph.x_axis.title_text": "Période", "graph.y_axis.title_text": "Commandes"},
             "dataset_query": {"database": ids['db'], "type": "native", "native": {"query": SQL, "template-tags": {"periode": tag}}},
             "parameters": [{"id": TAG_ID, "type": "temporal-unit", "target": ["dimension", ["template-tag", "periode"]],
                             "name": "Période", "slug": "periode", "default": "month"}]})
    # même tableau de bord d'une prise à l'autre (config.json > start), vidé de son filtre et de sa carte
    d = {"id": ids['dash']} if ids.get('dash') else api('POST', '/dashboard', {"name": "Suivi des commandes", "collection_id": None})
    api('PUT', f"/dashboard/{d['id']}", {"width": "full", "parameters": [], "tabs": [], "dashcards": [
        {"id": -1, "card_id": q['id'], "row": 0, "col": 0, "size_x": 24, "size_y": 10, "parameter_mappings": [], "visualization_settings": {}}]})
    return {"q_periode": q['id'], "dash": d['id']}


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    # Metabase recrée la base d'exemple SQLite à chaque démarrage (instantané) : retirée, sinon l'éditeur SQL
    # affiche « Sélectionnez une base de données » au lieu de « Sample Database »
    for d in api('GET', '/database')['data']:
        if d.get('is_sample'): api('DELETE', f"/database/{d['id']}")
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
# GROUP BY sans ORDER BY : agrégation triée (comme H2 dans l'original), redémarrage pour les connexions ouvertes (PIÈGES v22/v36)
if psql("SELECT setting FROM pg_settings WHERE name = 'enable_hashagg'").strip() == 'on':
    psql("ALTER DATABASE exemple SET enable_hashagg = off")
    subprocess.run(['docker', 'restart', PG], capture_output=True)
    while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)
    time.sleep(2)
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
