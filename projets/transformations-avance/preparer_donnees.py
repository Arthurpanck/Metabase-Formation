#!/usr/bin/env python3
"""Données de « Les transformations dans Metabase » (création originale, fusion des projets 055 et 059, mode clair).

Les transformations n'existent que sur une base compatible (pas la base d'exemple H2) : on recopie ORDERS et PRODUCTS de
la base d'exemple (mêmes lignes) dans un PostgreSQL frère (conteneur `entrepot`, port 5433), ajouté à Metabase sous le
nom « Entrepôt de données ». La vidéo crée elle-même « Commandes nettoyées » (SQL → table commandes_nettoyees) ;
« Ventes par jour » (SQL qui lit commandes_nettoyees → ventes_par_jour) existe déjà.

  python3 preparer_donnees.py            # conteneur Postgres + tables + base Metabase + transformation existante -> ids.json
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
NOM_BASE = 'Entrepôt de données'
DONNEES = os.path.join(RACINE, 'travail/transformations-avance/donnees')
VENTES = 'Ventes par jour'
TAGS = {'hourly': 'toutes_les_heures', 'daily': 'quotidien', 'weekly': 'hebdomadaire', 'monthly': 'mensuel'}
JOBS = {'hourly': 'Job horaire', 'daily': 'Job quotidien', 'weekly': 'Job hebdomadaire', 'monthly': 'Job mensuel'}
SCHEDULES = {'hourly': '0 0 * * * ? *', 'daily': '0 0 0 * * ? *', 'weekly': '0 0 0 ? * 1 *', 'monthly': '0 0 0 1 * ? *'}
SQL_VENTES = """SELECT
  date_trunc('day', created_at) AS day,
  category,
  count(*) AS orders,
  sum(total) AS revenue
FROM
  commandes_nettoyees
GROUP BY
  1, 2"""


def api(m, p, b=None, raw=None, ctype='application/json', ok404=False):
    data = raw if raw is not None else (json.dumps(b).encode() if b is not None else None)
    r = urllib.request.Request(base + '/api' + p, method=m, data=data, headers={'X-Metabase-Session': sid, 'Content-Type': ctype})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        if ok404 and e.code == 404: return None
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


def table_id(db, nom, attendre=False):
    for _ in range(60 if attendre else 1):
        for t in api('GET', f'/database/{db}/metadata')['tables']:
            if t['name'] == nom: return t
        if attendre:
            api('POST', f'/database/{db}/sync_schema', {}); time.sleep(2)
    return None


def creer_ventes(db_id):
    return api('POST', '/transform', {
        "name": VENTES, "source": {"type": "query", "query": {"database": db_id, "type": "native", "native": {"query": SQL_VENTES}}},
        "target": {"type": "table", "schema": "public", "name": "ventes_par_jour"}, "tag_ids": []})


# --------------------------------------------------------------------------------------------------- remise à zéro
if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    demarrer_pg()
    for t in api('GET', '/transform'):
        if True:   # toutes, y compris « Ventes par jour » (recréée sans historique d'exécution)
            # index demandés sur la transformation de la prise
            for ix in ((api('GET', f"/index?transform-id={t['id']}", ok404=True) or {}).get('data', [])):
                ix.get('request') and api('DELETE', f"/index/request/{ix['request']['id']}", ok404=True)
            api('DELETE', f"/transform/{t['id']}")
    for j in api('GET', '/transform-job'):
        if j['id'] not in set(ids['jobs'].values()):
            api('DELETE', f"/transform-job/{j['id']}")
    for t in api('GET', '/transform-tag'):
        if t['id'] not in set(ids['tags'].values()):
            api('DELETE', f"/transform-tag/{t['id']}")
    # « Job quotidien » remis à minuit (la vidéo règle 6 h)
    for bt, jid in ids['jobs'].items():
        api('PUT', f"/transform-job/{jid}", {"name": JOBS[bt], "schedule": SCHEDULES[bt], "ui_display_type": "cron/builder", "tag_ids": [ids['tags'][bt]]})
    for c in api('GET', '/card?f=all'):
        if c.get('database_id') == ids['db']:
            api('DELETE', f"/card/{c['id']}")
    # toutes les tables produites (y compris un nom mal saisi lors d'un essai) : sinon elles restent proposées
    for t in psql("SELECT tablename FROM pg_tables WHERE schemaname = 'public'").split():
        if t not in ('orders', 'products'):
            psql(f'DROP TABLE IF EXISTS public."{t}" CASCADE')
    api('POST', f"/database/{ids['db']}/sync_schema", {})
    for _ in range(60):   # attendre que la synchronisation les retire (accueil, sélecteur de table)
        if {t['name'] for t in api('GET', f"/database/{ids['db']}/metadata")['tables']} <= {'orders', 'products'}: break
        time.sleep(2)
    else:
        sys.exit('tables produites encore présentes après la synchronisation')
    # « Ventes par jour » recréée : jamais exécutée, sans tag (la vidéo pose « quotidien »)
    ids['ventes'] = creer_ventes(ids['db'])['id']
    json.dump(ids, open(ids_path, 'w'), indent=1)
    print('reset ok'); sys.exit()

# --------------------------------------------------------------------------------------------------- 1. export H2
os.makedirs(DONNEES, exist_ok=True)
h2 = next((d for d in api('GET', '/database')['data'] if d.get('is_sample')), None)
for t in ('ORDERS', 'PRODUCTS'):
    f = os.path.join(DONNEES, t + '.csv')
    if not os.path.exists(f):
        q = json.dumps({"database": h2['id'], "type": "native", "native": {"query": f"select * from {t} order by id"}})
        raw = urllib.parse.urlencode({'query': q, 'format_rows': 'false'}).encode()
        open(f, 'w').write(api('POST', '/dataset/csv', raw=raw, ctype='application/x-www-form-urlencoded'))

# --------------------------------------------------------------------------------------------------- 2. PostgreSQL
demarrer_pg()
psql("""
CREATE TABLE IF NOT EXISTS products (id bigint PRIMARY KEY, ean text, title text, category text, vendor text,
  price double precision, rating double precision, created_at timestamp);
CREATE TABLE IF NOT EXISTS orders (id bigint PRIMARY KEY, user_id bigint, product_id bigint REFERENCES products(id),
  subtotal double precision, tax double precision, total double precision, discount double precision,
  created_at timestamp, quantity integer);
""")
if psql("SELECT count(*) FROM orders").strip() == '0':
    for t, cols in (('products', 'id,ean,title,category,vendor,price,rating,created_at'),
                    ('orders', 'id,user_id,product_id,subtotal,tax,total,discount,created_at,quantity')):
        lignes = list(csv.reader(open(os.path.join(DONNEES, t.upper() + '.csv'))))
        en_tete, corps = [c.lower() for c in lignes[0]], lignes[1:]
        idx = [en_tete.index(c) for c in cols.split(',')]
        sortie = io.StringIO(); w = csv.writer(sortie)
        for l in corps:
            w.writerow([l[i] for i in idx])
        psql(f"COPY {t} ({cols}) FROM STDIN WITH (FORMAT csv)", stdin=sortie.getvalue())
print('postgres :', psql("SELECT (SELECT count(*) FROM orders), (SELECT count(*) FROM products)").split())

# --------------------------------------------------------------------------------------------------- 3. base Metabase
api('PUT', '/setting/transforms-enabled', {"value": True})
db = next((d for d in api('GET', '/database')['data'] if d['engine'] == 'postgres' and d['details'].get('port') == PORT), None)
if not db:
    db = api('POST', '/database', {"engine": "postgres", "name": NOM_BASE, "details": {"host": "localhost", "port": PORT,
             "dbname": PGDB, "user": "postgres", "password": "exemple", "ssl": False}, "is_full_sync": True})
for _ in range(90):
    tables = api('GET', f"/database/{db['id']}/metadata")['tables']
    if {t['name'] for t in tables} >= {'orders', 'products'} and all(t.get('initial_sync_status') == 'complete' for t in tables): break
    time.sleep(2)
champs = {(t['name'], f['name']): f for t in tables for f in t['fields']}
api('PUT', f"/field/{champs[('orders', 'product_id')]['id']}",
    {"semantic_type": "type/FK", "fk_target_field_id": champs[('products', 'id')]['id']})
for t in tables:   # noms d'affichage des tables brutes, comme la base d'exemple
    api('PUT', f"/table/{t['id']}", {"display_name": t['name'].capitalize()})

# --------------------------------------------------------------------------------------------------- 4. étiquettes, propriétaire
# une étiquette par job intégré, nommée en français ; chaque job exécute son étiquette
existants = {t['name']: t['id'] for t in api('GET', '/transform-tag')}
tags = {}
for bt, nom in TAGS.items():
    tags[bt] = existants.get(nom) or api('POST', '/transform-tag', {"name": nom})['id']
# les jobs intégrés perdent leur type au premier PUT : on les gère par nom (recréés s'ils manquent)
jobs_ex = {j['name']: j for j in api('GET', '/transform-job')}
jobs = {}
for bt in ('hourly', 'daily', 'weekly', 'monthly'):
    corps = {"name": JOBS[bt], "schedule": SCHEDULES[bt], "ui_display_type": "cron/builder", "tag_ids": [tags[bt]]}
    j = jobs_ex.get(JOBS[bt])
    jobs[bt] = api('PUT', f"/transform-job/{j['id']}", corps)['id'] if j else api('POST', '/transform-job', corps)['id']
moi = api('GET', '/user/current')
api('PUT', f"/user/{moi['id']}", {"first_name": "Camille", "last_name": "Durand"})

# --------------------------------------------------------------------------------------------------- 5. transformation existante
existants = {t['name']: t for t in api('GET', '/transform')}
v = existants.get(VENTES) or creer_ventes(db['id'])
ids = {"db": db['id'], "tables": {t['name']: t['id'] for t in tables if t['name'] in ('orders', 'products')}, "ventes": v['id'], "tags": tags, "jobs": jobs}
json.dump(ids, open(ids_path, 'w'), indent=1)
api('POST', '/search/force-reindex', {})
print('ok', json.dumps(ids))
