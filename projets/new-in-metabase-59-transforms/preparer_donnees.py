#!/usr/bin/env python3
"""Données propres à CETTE vidéo (055, « New in Metabase 59: Transforms »).

L'original travaille dans la Data Studio sur un entrepôt PostgreSQL « Our Wonderful Data Warehouse » (schéma public) qui
contient les tables Accounts et Analytic Events de la base d'exemple, plus des transformations déjà créées.
Les transformations ne marchent que sur une base compatible (pas la base d'exemple H2) : on recopie donc ces tables
telles quelles (mêmes lignes) dans un PostgreSQL frère (conteneur `entrepot`, port 5433), ajouté à Metabase sous le
nom « Notre formidable entrepôt de données ». La base d'exemple H2 reste (elle figure dans « Données connectées »).
Les transformations déjà présentes dans l'original sont recréées par l'API avec des noms traduits (voir TRANSFORMS).

  python3 preparer_donnees.py            # conteneur Postgres + tables + base Metabase + transformations -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime ce qu'une prise a créé
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import csv, io, json, os, subprocess, sys, time, urllib.error, urllib.parse, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(RACINE, 'outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
PG, PORT, PGDB = 'entrepot', 5433, 'entrepot'
NOM_BASE = 'Notre formidable entrepôt de données'
DONNEES = os.path.join(RACINE, 'travail/new-in-metabase-59-transforms/donnees')


def api(m, p, b=None, raw=None, ctype='application/json'):
    data = raw if raw is not None else (json.dumps(b).encode() if b is not None else None)
    r = urllib.request.Request(base + '/api' + p, method=m, data=data, headers={'X-Metabase-Session': sid, 'Content-Type': ctype})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        sys.exit(f'{m} {p} -> {e.code} {e.read().decode()[:400]}')


def psql(sql, stdin=None):
    return subprocess.run(['docker', 'exec', '-i', PG, 'psql', '-q', '-t', '-A', '-v', 'ON_ERROR_STOP=1', '-p', str(PORT), '-U', 'postgres',
                           '-d', PGDB, '-c', sql], input=stdin, capture_output=True, text=True, check=True).stdout


def demarrer_pg():
    if subprocess.run(['docker', 'inspect', PG], capture_output=True).returncode:
        subprocess.run(['docker', 'run', '-d', '--name', PG, '--network', 'host', '-e', 'POSTGRES_PASSWORD=exemple', '-e', f'POSTGRES_DB={PGDB}',
                        '-e', f'PGPORT={PORT}', 'mirror.gcr.io/library/postgres:16-alpine'], check=True)
    subprocess.run(['docker', 'start', PG], capture_output=True)
    while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)
    time.sleep(1)


# --------------------------------------------------------------------------------------------------- remise à zéro
if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    demarrer_pg()
    garder = set(ids['transforms'].values())
    for t in api('GET', '/transform'):
        if t['id'] not in garder:
            api('DELETE', f"/transform/{t['id']}")
    for j in api('GET', '/transform-job'):
        if j['id'] not in set(ids.get('jobs', {}).values()) and not j.get('built_in_type'):
            api('DELETE', f"/transform-job/{j['id']}")
    for t in api('GET', '/transform-tag'):
        if t['id'] not in set(ids['tags'].values()):
            api('DELETE', f"/transform-tag/{t['id']}")
    for c in api('GET', '/card?f=all'):
        if c.get('database_id') == ids['db']:
            api('DELETE', f"/card/{c['id']}")
    psql("DROP TABLE IF EXISTS public.events_transform CASCADE")
    api('POST', f"/database/{ids['db']}/sync_schema", {})
    print('reset ok'); sys.exit()

# --------------------------------------------------------------------------------------------------- 1. export H2
os.makedirs(DONNEES, exist_ok=True)
h2 = next((d for d in api('GET', '/database')['data'] if d.get('is_sample')), None)
for t in ('ACCOUNTS', 'ANALYTIC_EVENTS'):
    f = os.path.join(DONNEES, t + '.csv')
    if not os.path.exists(f):
        q = json.dumps({"database": h2['id'], "type": "native", "native": {"query": f"select * from {t} order by id"}})
        raw = urllib.parse.urlencode({'query': q, 'format_rows': 'false'}).encode()
        open(f, 'w').write(api('POST', '/dataset/csv', raw=raw, ctype='application/x-www-form-urlencoded'))

# --------------------------------------------------------------------------------------------------- 2. PostgreSQL
demarrer_pg()
psql("""
CREATE TABLE IF NOT EXISTS accounts (id bigint PRIMARY KEY, email text, first_name text, last_name text, plan text, source text,
  seats integer, created_at timestamp, trial_ends_at timestamp, canceled_at timestamp, trial_converted boolean,
  active_subscription boolean, legacy_plan boolean, latitude double precision, longitude double precision, country text);
CREATE TABLE IF NOT EXISTS analytic_events (id bigint PRIMARY KEY, account_id bigint REFERENCES accounts(id), event text,
  timestamp timestamp, page_url text, button_label text);
""")
if psql("SELECT count(*) FROM analytic_events").strip() == '0':
    for t in ('accounts', 'analytic_events'):
        lignes = list(csv.reader(open(os.path.join(DONNEES, t.upper() + '.csv'))))
        en_tete, corps = lignes[0], lignes[1:]
        sortie = io.StringIO(); w = csv.writer(sortie)
        for l in corps:
            w.writerow([{'1': 't', '0': 'f'}.get(v, v) if en_tete[i] in ('TRIAL_CONVERTED', 'ACTIVE_SUBSCRIPTION', 'LEGACY_PLAN') else v
                        for i, v in enumerate(l)])
        psql(f"COPY {t} FROM STDIN WITH (FORMAT csv)", stdin=sortie.getvalue())
print('postgres :', psql("SELECT (SELECT count(*) FROM accounts), (SELECT count(*) FROM analytic_events)").split())

# --------------------------------------------------------------------------------------------------- 3. base Metabase
api('PUT', '/setting/transforms-enabled', {"value": True})
db = next((d for d in api('GET', '/database')['data'] if d['engine'] == 'postgres' and d['details'].get('port') == PORT), None)
if not db:
    db = api('POST', '/database', {"engine": "postgres", "name": NOM_BASE, "details": {"host": "localhost", "port": PORT,
             "dbname": PGDB, "user": "postgres", "password": "exemple", "ssl": False}, "is_full_sync": True})


def tables_pretes(noms):
    for i in range(90):
        tables = api('GET', f"/database/{db['id']}/metadata")['tables']
        if {t['name'] for t in tables} >= set(noms) and all(t.get('initial_sync_status') == 'complete' for t in tables): return tables
        time.sleep(2)
    sys.exit(f'tables absentes : {noms}')


tables = tables_pretes({'accounts', 'analytic_events'})
champs = {(t['name'], f['name']): f for t in tables for f in t['fields']}
api('PUT', f"/field/{champs[('analytic_events', 'account_id')]['id']}",
    {"semantic_type": "type/FK", "fk_target_field_id": champs[('accounts', 'id')]['id']})
api('PUT', f"/field/{champs[('accounts', 'email')]['id']}", {"semantic_type": "type/Email"})
api('PUT', f"/field/{champs[('analytic_events', 'page_url')]['id']}", {"semantic_type": "type/URL"})

# --------------------------------------------------------------------------------------------------- 4. étiquettes, propriétaire
# étiquettes intégrées créées dans la langue du site au 1er démarrage, à moitié traduites (« daily », « toutes les heures ») :
# renommées en français cohérent (l'original : daily / hourly / weekly / monthly)
TAGS = {'hourly': 'toutes_les_heures', 'daily': 'quotidien', 'weekly': 'hebdomadaire', 'monthly': 'mensuel'}
tags = {}
for t in api('GET', '/transform-tag'):
    if t.get('built_in_type') in TAGS and t['name'] != TAGS[t['built_in_type']]:
        api('PUT', f"/transform-tag/{t['id']}", {"name": TAGS[t['built_in_type']]})
    tags[t.get('built_in_type') or t['name']] = t['id']
# propriétaire affiché « Admin Démo » (original : « Admin Person ») ; le compte neuf de la prise porte le même nom (config.json)
api('PUT', '/user/1', {"first_name": "Admin", "last_name": "Démo"})

# --------------------------------------------------------------------------------------------------- 5. transformations existantes
# liste de l'original à 32 s (même ordre de création) ; noms traduits, tables cibles = identifiants de l'original
SQL_ENRICHI = """WITH activity AS (
  SELECT
    max(timestamp) AS last_active_at,
    account_id
  FROM
    events_transform
  GROUP BY
    account_id
)
SELECT
  acct.id,
  concat(acct.first_name, ' ', acct.last_name) AS acct_name,
  activity.last_active_at,
  CASE
    WHEN acct.source IS NULL THEN 'Direct'
    WHEN TRIM(acct.source) = '' THEN 'Direct'
    ELSE INITCAP(acct.source)
  END AS source_clean,
  acct.created_at,
  acct.legacy_plan,
  acct.active_subscription,
  acct.seats
FROM
  accounts AS acct
  JOIN activity ON acct.id = activity.account_id"""
TRANSFORMS = [
    {"name": "Entonnoir d'événements", "table": "event_funnel", "tags": ['daily'], "executer": True,
     "sql": "SELECT\n  event,\n  count(*) AS events,\n  count(DISTINCT account_id) AS accounts\nFROM\n  analytic_events\nGROUP BY\n  event"},
    {"name": "Comptes - transformés", "table": "accounts_clean", "tags": ['daily'], "executer": True,
     "sql": "SELECT\n  id,\n  lower(email) AS email,\n  initcap(first_name) AS first_name,\n  initcap(last_name) AS last_name,\n  plan,\n  seats,\n  created_at\nFROM\n  accounts\nWHERE\n  email IS NOT NULL"},
    {"name": "Pages vues", "table": "events_clean", "tags": ['hourly'], "executer": True,
     "sql": "SELECT\n  id,\n  account_id,\n  timestamp,\n  page_url\nFROM\n  analytic_events\nWHERE\n  event = 'Page Viewed'"},
    {"name": "Abonnements des comptes - staging", "table": "account_subscriptions", "tags": ['weekly'], "executer": True,
     "sql": "SELECT\n  id AS account_id,\n  plan,\n  active_subscription,\n  trial_converted,\n  trial_ends_at,\n  canceled_at\nFROM\n  accounts"},
    {"name": "Comptes - enrichis", "table": "accounts_enriched", "tags": [], "executer": False, "sql": SQL_ENRICHI},
]

ids = {"db": db['id'], "tables": {t['name']: t['id'] for t in tables}, "transforms": {}, "jobs": {}}
existants = {t['name']: t for t in api('GET', '/transform')}
for tr in TRANSFORMS:
    t = existants.get(tr['name'])
    if not t:
        t = api('POST', '/transform', {"name": tr['name'], "source": {"type": "query", "query": {"database": db['id'], "type": "native",
                "native": {"query": tr['sql']}}}, "target": {"type": "table", "schema": "public", "name": tr['table']},
                "tag_ids": [tags[x] for x in tr['tags']]})
        if tr['executer']:
            api('POST', f"/transform/{t['id']}/run", {}); time.sleep(2)
    ids['transforms'][tr['name']] = t['id']
# tâches intégrées déjà exécutées une fois (« Dernière exécution » remplie, comme l'original), sauf la mensuelle
for j in api('GET', '/transform-job'):
    ids['jobs'][j['name']] = j['id']
    if j.get('built_in_type') in ('hourly', 'daily', 'weekly') and not j.get('last_run'):
        api('POST', f"/transform-job/{j['id']}/run", {}); time.sleep(3)
ids['tags'] = tags
json.dump(ids, open(ids_path, 'w'), indent=1)
api('POST', '/search/force-reindex', {})
print('ok', json.dumps(ids)[:300])
