#!/usr/bin/env python3
"""Données propres à « How Metabase works with your database » (062).

L'original n'utilise que la base d'exemple et le contenu d'exemple (collection « Examples » : modèle « Orders + People »,
tableau de bord d'exemple). Rien à créer : on note les identifiants utiles et on remet à zéro entre deux prises.
  python3 preparer_donnees.py            # relève les identifiants -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions créées par une prise précédente
  python3 preparer_donnees.py --entrepot # refonte 2026-12 (modèles vs transformations) : entrepôt PostgreSQL frère
        (conteneur `entrepot`, port 5433) avec Orders et Products de la base d'exemple, base « Entrepôt de données »,
        transformations activées, transformation « Ventes mensuelles » (table `ventes_mensuelles`) jamais exécutée -> ids.json
  python3 preparer_donnees.py --entrepot --reset   # avant CHAQUE prise de la refonte : transformation recréée (« jamais
        exécutée »), table de sortie supprimée et base resynchronisée
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, subprocess, sys, time, urllib.parse, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()


def api(m, p, b=None, raw=None, ctype='application/json'):
    data = raw if raw is not None else (json.dumps(b).encode() if b is not None else None)
    r = urllib.request.Request(base + '/api' + p, method=m, data=data, headers={'X-Metabase-Session': sid, 'Content-Type': ctype})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


ids_path = os.path.join(HERE, 'ids.json')
PG, PORT, PGDB = 'entrepot', 5433, 'entrepot'
NOM_BASE = 'Entrepôt de données'
SQL_CA = """SELECT
  date_trunc('month', o.created_at)::date AS mois,
  p.category AS categorie,
  count(*) AS commandes,
  round(sum(o.total)) AS ventes
FROM orders o
JOIN products p ON p.id = o.product_id
GROUP BY 1, 2
ORDER BY 1, 2"""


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


def entrepot():
    demarrer_pg()
    sample = next(d for d in api('GET', '/database')['data'] if d.get('is_sample'))
    psql("""CREATE TABLE IF NOT EXISTS products (id bigint PRIMARY KEY, ean text, title text, category text, vendor text,
      price double precision, rating double precision, created_at timestamp);
    CREATE TABLE IF NOT EXISTS orders (id bigint PRIMARY KEY, user_id bigint, product_id bigint REFERENCES products(id),
      subtotal double precision, tax double precision, total double precision, discount double precision,
      created_at timestamp, quantity integer);""")
    for t, cols in (('products', 'ID, EAN, TITLE, CATEGORY, VENDOR, PRICE, RATING, CREATED_AT'),
                    ('orders', 'ID, USER_ID, PRODUCT_ID, SUBTOTAL, TAX, TOTAL, DISCOUNT, CREATED_AT, QUANTITY')):
        if psql(f"SELECT count(*) FROM {t}").strip() == '0':
            q = json.dumps({"database": sample['id'], "type": "native", "native": {"query": f"select {cols} from {t.upper()} order by ID"}})
            raw = urllib.parse.urlencode({'query': q, 'format_rows': 'false'}).encode()
            csv_txt = api('POST', '/dataset/csv', raw=raw, ctype='application/x-www-form-urlencoded')
            psql(f"COPY {t} FROM STDIN WITH (FORMAT csv, HEADER true)", stdin=csv_txt)
    print('postgres :', psql("SELECT (SELECT count(*) FROM products), (SELECT count(*) FROM orders)").split())
    api('PUT', '/setting/transforms-enabled', {"value": True})
    db = next((d for d in api('GET', '/database')['data'] if d['engine'] == 'postgres' and d['details'].get('port') == PORT), None)
    if not db:
        db = api('POST', '/database', {"engine": "postgres", "name": NOM_BASE, "details": {"host": "localhost", "port": PORT,
                 "dbname": PGDB, "user": "postgres", "password": "exemple", "ssl": False}, "is_full_sync": True})
    for i in range(90):
        tables = api('GET', f"/database/{db['id']}/metadata")['tables']
        if {t['name'] for t in tables} >= {'orders', 'products'} and all(t.get('initial_sync_status') == 'complete' for t in tables): break
        time.sleep(2)
    # propriétaire affiché dans « Paramètres » : « Admin Démo » (et non « Metabot Demo », nom du compte d'installation)
    api('PUT', '/user/1', {"first_name": "Admin", "last_name": "Démo"})
    existants = {t['name']: t for t in api('GET', '/transform')}
    if '--reset' in sys.argv:          # état « jamais exécutée » : on recrée la transformation, on supprime sa table
        for t in existants.values(): api('DELETE', f"/transform/{t['id']}")
        psql("DROP TABLE IF EXISTS public.ventes_mensuelles, public.ca_mensuel CASCADE")
        api('POST', f"/database/{db['id']}/sync_schema", {}); time.sleep(4)
        existants = {}
    t = existants.get("Ventes mensuelles") or api('POST', '/transform', {"name": "Ventes mensuelles",
        "source": {"type": "query", "query": {"database": db['id'], "type": "native", "native": {"query": SQL_CA}}},
        "target": {"type": "table", "schema": "public", "name": "ventes_mensuelles"}})
    ids = json.load(open(ids_path)) if os.path.exists(ids_path) else {}
    ids.update({'entrepot': db['id'], 'transformation': t['id']})
    json.dump(ids, open(ids_path, 'w'), indent=1, ensure_ascii=False)
    print('entrepot ok', db['id'], t['id'])


if '--entrepot' in sys.argv:
    entrepot(); sys.exit()
if '--reset' in sys.argv and '--entrepot' not in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card'):
        if c['id'] not in ids['cartes_initiales'] and not c.get('archived'):
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

ids = {'cartes_initiales': [c['id'] for c in api('GET', '/card')]}
for d in api('GET', '/database')['data']:
    if d['name'] == 'Sample Database': ids['base'] = d['id']
for x in api('GET', '/search?q=Orders%20%2B%20People')['data']:
    if x['model'] == 'dataset' and x['name'] == 'Orders + People': ids['orders_people'] = x['id']
for x in api('GET', '/search?models=dashboard')['data']:
    ids.setdefault('dashboards', []).append([x['id'], x['name']])
json.dump(ids, open(ids_path, 'w'), indent=1, ensure_ascii=False)
print(json.dumps(ids, ensure_ascii=False))
