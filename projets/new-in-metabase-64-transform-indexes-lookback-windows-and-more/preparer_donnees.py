#!/usr/bin/env python3
"""Données propres à CETTE vidéo (059, « New in Metabase 64: Transform indexes, lookback windows, and more »).

L'original travaille dans le Studio de données sur une base PostgreSQL (« Supabase », schéma public) qui contient des
commandes de pizzas brutes et deux transformations déjà créées :
  « Staging: Clean orders »      (éditeur de requête)  -> table pizza_orders_clean
  « Mart: pizza crime report »   (SQL, lit pizza_orders_clean) -> table pizza_crimes
On recrée tout dans un PostgreSQL frère (conteneur `entrepot`, port 5433), ajouté à Metabase sous le nom NOM_BASE,
avec des noms traduits (identifiants de tables de l'original, libellés de colonnes en français).

  python3 preparer_donnees.py            # conteneur Postgres + tables + base Metabase + transformations -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : remet transformations, index et réglages à l'état initial
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, random, subprocess, sys, time, urllib.error, urllib.request
from datetime import datetime, timedelta
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../..'))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(RACINE, 'outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
PG, PORT, PGDB = 'entrepot', 5433, 'entrepot'
NOM_BASE = 'Entrepôt Postgres'
STAGING, MART = 'Staging : commandes nettoyées', 'Mart : rapport des crimes contre la pizza'


def api(m, p, b=None, ok404=False):
    data = json.dumps(b).encode() if b is not None else None
    r = urllib.request.Request(base + '/api' + p, method=m, data=data, headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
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


# ------------------------------------------------------------------------------------------------ données brutes
CLIENTS = ['Camille Martin', 'Lucas Bernard', 'Léa Dubois', 'Hugo Thomas', 'Chloé Robert', 'Louis Richard', 'Emma Petit',
           'Gabriel Durand', 'Manon Leroy', 'Jules Moreau', 'Inès Simon', 'Arthur Laurent', 'Zoé Lefebvre', 'Nathan Michel',
           'Alice Garcia', 'Raphaël David', 'Lina Bertrand', 'Adam Roux', 'Jade Vincent', 'Léo Fournier']
PIZZERIAS = ['Chez Luigi', 'La Bella Napoli', 'Pizza Express Gare', 'Le Four à Bois', 'Mamma Mia', 'Pizza Pronto']
GARNITURES = [('Margherita', 0), ('Reine', 0), ('Quatre fromages', 0), ('Ananas et jambon', 4), ('Ananas et anchois', 5),
              ('Ketchup et frites', 4), ('Chocolat et chorizo', 5), ('Nutella', 3), ('Kebab', 2), ('Raclette', 1),
              ('Thon et maïs', 2), ('Saumon et crème', 1)]


def lignes_brutes(n=3000, graine=59):
    rnd = random.Random(graine)
    fin = datetime(2026, 11, 20, 12, 0)
    out = []
    for i in range(1, n + 1):
        g, c = rnd.choice(GARNITURES)
        quand = fin - timedelta(minutes=rnd.randint(0, 60 * 24 * 120))
        prix = round(rnd.uniform(8, 19), 2)
        # données « sales » de la source brute (casse, espaces), nettoyées par la transformation de staging
        client = rnd.choice(CLIENTS)
        client = rnd.choice([client, client.upper(), ' ' + client, client.lower()])
        out.append((i, client, rnd.choice(PIZZERIAS), g, c, prix, quand.strftime('%Y-%m-%d %H:%M:%S')))
    return out


SQL_MART = """SELECT
  customer,
  pizzeria,
  count(*) AS orders,
  round(avg(controversy_level), 1) AS avg_controversy,
  max(controversy_level) AS max_controversy,
  sum(price) AS total_spent
FROM
  pizza_orders_clean
GROUP BY
  customer,
  pizzeria
ORDER BY
  max_controversy DESC,
  orders DESC"""

# libellés FR des colonnes (identifiants de l'original conservés)
LIBELLES = {'order_id': 'ID de commande', 'customer': 'Client', 'pizzeria': 'Pizzeria', 'toppings': 'Garnitures',
            'controversy_level': 'Niveau de controverse', 'price': 'Prix', 'ordered_at': 'Commandée le',
            'orders': 'Commandes', 'avg_controversy': 'Controverse moyenne', 'max_controversy': 'Controverse max',
            'total_spent': 'Total dépensé'}


def libeller(db_id, tables):
    for t in api('GET', f'/database/{db_id}/metadata')['tables']:
        if t['name'] not in tables: continue
        for f in t['fields']:
            if f['name'] in LIBELLES and f['display_name'] != LIBELLES[f['name']]:
                api('PUT', f"/field/{f['id']}", {"display_name": LIBELLES[f['name']]})


def tables_pretes(db_id, noms):
    for i in range(90):
        tables = api('GET', f"/database/{db_id}/metadata")['tables']
        if {t['name'] for t in tables} >= set(noms) and all(t.get('initial_sync_status') == 'complete' for t in tables if t['name'] in noms):
            return {t['name']: t for t in tables}
        time.sleep(2)
    sys.exit(f'tables absentes : {noms}')


def attendre_execution(tid):
    for i in range(60):
        t = api('GET', f'/transform/{tid}')
        lr = t.get('last_run') or {}
        if lr.get('status') in ('succeeded', 'failed'): return lr['status']
        time.sleep(1)
    return 'inconnu'


def etat_initial(ids):
    """état de départ de l'original : staging non incrémental, mart sans index (l'index est créé pendant la démo).
    Index : POST /api/index/request (créé à l'exécution suivante), DELETE /api/index/request/:id (supprimé à l'exécution suivante)."""
    st = api('GET', f"/transform/{ids['transforms']['staging']}")
    src = st['source']; src.pop('source-incremental-strategy', None)
    tgt = st['target']; tgt['type'] = 'table'; tgt.pop('target-incremental-strategy', None)
    api('PUT', f"/transform/{st['id']}", {"source": src, "target": tgt})
    for tid in ids['transforms'].values():
        idx = api('GET', f'/index?transform-id={tid}')['data']
        for ix in idx:
            if ix.get('request'): api('DELETE', f"/index/request/{ix['request']['id']}", ok404=True)
        if idx:
            api('POST', f'/transform/{tid}/run', {}); attendre_execution(tid)
    for tid in ids['transforms'].values():
        api('POST', f'/transform/{tid}/run', {}); attendre_execution(tid)
    api('PUT', '/setting/anon-tracking-enabled', {"value": False})



if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    demarrer_pg()
    garder = set(ids['transforms'].values())
    for t in api('GET', '/transform'):
        if t['id'] not in garder: api('DELETE', f"/transform/{t['id']}")
    etat_initial(ids)
    print('reset ok'); sys.exit()

# ------------------------------------------------------------------------------------------------ 1. PostgreSQL
demarrer_pg()
psql("""CREATE TABLE IF NOT EXISTS pizza_orders (order_id bigint PRIMARY KEY, customer text, pizzeria text, toppings text,
  controversy_level integer, price numeric(6,2), ordered_at timestamp)""")
if psql("SELECT count(*) FROM pizza_orders").strip() == '0':
    psql("COPY pizza_orders FROM STDIN WITH (FORMAT csv)", stdin=''.join(
        ','.join('"%s"' % str(v).replace('"', '""') for v in l) + '\n' for l in lignes_brutes()))
print('postgres :', psql("SELECT count(*) FROM pizza_orders").strip(), 'commandes')

# ------------------------------------------------------------------------------------------------ 2. base Metabase
api('PUT', '/setting/transforms-enabled', {"value": True})
for d in api('GET', '/database')['data']:
    if d['engine'] == 'postgres' and d['details'].get('port') == PORT and d['name'] != NOM_BASE:
        api('DELETE', f"/database/{d['id']}")
db = next((d for d in api('GET', '/database')['data'] if d['engine'] == 'postgres' and d['details'].get('port') == PORT), None)
if not db:
    db = api('POST', '/database', {"engine": "postgres", "name": NOM_BASE, "details": {"host": "localhost", "port": PORT,
             "dbname": PGDB, "user": "postgres", "password": "exemple", "ssl": False}, "is_full_sync": True})
tables = tables_pretes(db['id'], {'pizza_orders'})
libeller(db['id'], {'pizza_orders'})
api('PUT', '/user/1', {"first_name": "Admin", "last_name": "Démo"})

# ------------------------------------------------------------------------------------------------ 3. transformations
existants = {t['name']: t for t in api('GET', '/transform')}
for t in list(existants.values()):
    if t['name'] not in (STAGING, MART): api('DELETE', f"/transform/{t['id']}"); existants.pop(t['name'])
po = tables['pizza_orders']
champ = {f['name']: f['id'] for f in po['fields']}
if STAGING not in existants:
    # éditeur de requête : colonnes nettoyées (casse et espaces du client)
    q = {"source-table": po['id'],
         "expressions": {"customer": ["trim", ["field", champ['customer'], None]]},
         "fields": [["field", champ[c], None] for c in ('order_id', 'pizzeria', 'toppings', 'controversy_level', 'price', 'ordered_at')]
                   + [["expression", "customer"]]}
    psql("DROP TABLE IF EXISTS public.pizza_orders_clean CASCADE")
    existants[STAGING] = api('POST', '/transform', {"name": STAGING, "source": {"type": "query", "query": {"database": db['id'], "type": "query", "query": q}},
                             "target": {"type": "table", "schema": "public", "name": "pizza_orders_clean"}})
sid_ = existants[STAGING]['id']
api('POST', f'/transform/{sid_}/run', {}); print('staging :', attendre_execution(sid_))
api('POST', f"/database/{db['id']}/sync_schema", {})
tables = tables_pretes(db['id'], {'pizza_orders', 'pizza_orders_clean'})
if MART in existants and SQL_MART not in json.dumps(existants[MART]['source'], ensure_ascii=False).replace('\\n', '\n'):
    api('DELETE', f"/transform/{existants.pop(MART)['id']}")
if MART not in existants:
    existants[MART] = api('POST', '/transform', {"name": MART, "source": {"type": "query", "query": {"database": db['id'], "type": "native",
                          "native": {"query": SQL_MART}}}, "target": {"type": "table", "schema": "public", "name": "pizza_crimes"}})
mid = existants[MART]['id']
# liste des transformations triée par création : Mart avant Staging, comme l'original -> Staging recréée après Mart
# (sa table pizza_orders_clean reste en place)
if sid_ < mid:
    st = api('GET', f'/transform/{sid_}')
    api('DELETE', f'/transform/{sid_}')
    psql("DROP TABLE IF EXISTS public.pizza_orders_clean CASCADE")
    sid_ = api('POST', '/transform', {"name": STAGING, "source": {"type": "query", "query": st['source']['query']},
               "target": {"type": "table", "schema": "public", "name": "pizza_orders_clean"}})['id']
    api('POST', f'/transform/{sid_}/run', {}); print('staging recréée :', attendre_execution(sid_))
api('POST', f'/transform/{mid}/run', {}); print('mart :', attendre_execution(mid))
api('POST', f"/database/{db['id']}/sync_schema", {})
tables = tables_pretes(db['id'], {'pizza_orders', 'pizza_orders_clean', 'pizza_crimes'})
libeller(db['id'], {'pizza_orders', 'pizza_orders_clean', 'pizza_crimes'})

ids = {"db": db['id'], "tables": {n: t['id'] for n, t in tables.items()}, "transforms": {"staging": sid_, "mart": mid}}
json.dump(ids, open(ids_path, 'w'), indent=1)
print('ok', json.dumps(ids))
