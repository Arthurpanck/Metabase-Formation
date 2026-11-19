#!/usr/bin/env python3
"""Données propres à CETTE vidéo (015, colonnes personnalisées).

L'original travaille sur la table « Analytic Events » de la base d'exemple et utilise des fonctions à expression
régulière : « Extract domain, subdomain… » → Host sur Page URL, puis regexextract([Page URL], "/.*").
Dans Metabase 0.65, la base d'exemple (H2) ne les prend PAS en charge (« Fonction non prise en charge regexExtract »,
et pas d'entrée « Extraire domaine… » dans le menu de Page URL). On recopie donc les tables Analytic Events et
Accounts de la base d'exemple, telles quelles (mêmes lignes, mêmes dates : mars 2022, comptes 2020-2031), dans un
PostgreSQL local (conteneur `custompg`, port 5434), avec la clé étrangère account_id → accounts.id, et on l'ajoute
à Metabase sous le nom « Sample Database ». La base d'exemple H2 est retirée pour éviter deux « Sample Database ».

  python3 preparer_donnees.py            # conteneur Postgres + tables + base Metabase -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions créées par une prise
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import csv, io, json, os, subprocess, sys, time, urllib.parse, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(RACINE, 'outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
PG, PORT = 'custompg', 5434
DONNEES = os.path.join(RACINE, 'travail/how-to-create-custom-columns/donnees')


def api(m, p, b=None, raw=None, ctype='application/json'):
    data = raw if raw is not None else (json.dumps(b).encode() if b is not None else None)
    r = urllib.request.Request(base + '/api' + p, method=m, data=data, headers={'X-Metabase-Session': sid, 'Content-Type': ctype})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card?f=all'):
        if c.get('database_id') == ids['db']:
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

# 1. export des deux tables de la base d'exemple H2 (avant de la retirer)
os.makedirs(DONNEES, exist_ok=True)
h2 = next((d for d in api('GET', '/database')['data'] if d.get('is_sample')), None)
for t in ('ACCOUNTS', 'ANALYTIC_EVENTS'):
    f = os.path.join(DONNEES, t + '.csv')
    if not os.path.exists(f):
        q = json.dumps({"database": h2['id'], "type": "native", "native": {"query": f"select * from {t} order by id"}})
        raw = urllib.parse.urlencode({'query': q, 'format_rows': 'false'}).encode()
        open(f, 'w').write(api('POST', '/dataset/csv', raw=raw, ctype='application/x-www-form-urlencoded'))

# 2. PostgreSQL (conteneur frère, réseau hôte)
if subprocess.run(['docker', 'inspect', PG], capture_output=True).returncode:
    subprocess.run(['docker', 'run', '-d', '--name', PG, '--network', 'host', '-e', 'POSTGRES_PASSWORD=exemple', '-e', 'POSTGRES_DB=exemple',
                    '-e', f'PGPORT={PORT}', 'mirror.gcr.io/library/postgres:16-alpine'], check=True)
subprocess.run(['docker', 'start', PG], capture_output=True)
while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)
time.sleep(2)

def psql(sql, stdin=None):
    return subprocess.run(['docker', 'exec', '-i', PG, 'psql', '-q', '-t', '-A', '-v', 'ON_ERROR_STOP=1', '-p', str(PORT), '-U', 'postgres', '-d', 'exemple', '-c', sql],
                          input=stdin, capture_output=True, text=True, check=True).stdout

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

# 3. base Metabase « Sample Database » (Postgres) ; retrait de la base d'exemple H2
if h2:
    api('DELETE', f"/database/{h2['id']}")
db = next((d for d in api('GET', '/database')['data'] if d['engine'] == 'postgres' and d['details'].get('port') == PORT), None)
if not db:
    db = api('POST', '/database', {"engine": "postgres", "name": "Sample Database", "details": {"host": "localhost", "port": PORT,
             "dbname": "exemple", "user": "postgres", "password": "exemple", "ssl": False}, "is_full_sync": True})
for i in range(60):
    tables = api('GET', f"/database/{db['id']}/metadata")['tables']
    if {t['name'] for t in tables} >= {'accounts', 'analytic_events'} and all(t.get('initial_sync_status') == 'complete' for t in tables): break
    time.sleep(2)
T = {t['name']: t for t in tables}
champs = {(t['name'], f['name']): f for t in tables for f in t['fields']}
# même métadonnées que la base d'exemple : Page URL = URL (« Extraire domaine… »), Account ID = clé étrangère
api('PUT', f"/field/{champs[('analytic_events', 'page_url')]['id']}", {"semantic_type": "type/URL"})
api('PUT', f"/field/{champs[('analytic_events', 'account_id')]['id']}",
    {"semantic_type": "type/FK", "fk_target_field_id": champs[('accounts', 'id')]['id']})
api('PUT', f"/field/{champs[('accounts', 'email')]['id']}", {"semantic_type": "type/Email"})
api('POST', f"/database/{db['id']}/rescan_values", {})
api('POST', '/search/force-reindex', {})
json.dump({"db": db['id'], "events": T['analytic_events']['id'], "accounts": T['accounts']['id'],
           "champs": {f"{t}.{c}": f['id'] for (t, c), f in champs.items()}}, open(ids_path, 'w'), indent=1)
print('ok', T['analytic_events']['display_name'], T['analytic_events']['id'], [f['display_name'] for f in T['analytic_events']['fields']])
