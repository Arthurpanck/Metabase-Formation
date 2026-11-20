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


SQL_EVENEMENTS = """SELECT
  ae.id AS id,
  ae.account_id AS account_id,
  ae.event AS event,
  ae.timestamp AS timestamp,
  SPLIT_PART(ae.page_url, '/', 2) as page_path,
  COALESCE(
     SPLIT_PART(ae.page_url, '/', 2),
     ae.button_label
  ) AS target,
  a.email AS acc_email
FROM
  analytic_events as ae join accounts as a on ae.account_id = a.id
WHERE
  a.legacy_plan = FALSE"""
SQL_ENRICHIS = """WITH activity AS (
    SELECT
      max(timestamp) AS last_active_at,
      account_id
    FROM
      events_transformed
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
# transformations déjà présentes dans l'original (noms traduits ; code des trois premières jamais montré)
TRANSFOS = [("Entonnoir d'événements", "event_funnel", "SELECT\n  event,\n  count(*) AS events\nFROM\n  analytic_events\nGROUP BY\n  event"),
            ("Comptes - transformés", "accounts_clean", "SELECT\n  id,\n  lower(email) AS email,\n  plan,\n  seats,\n  created_at\nFROM\n  accounts"),
            ("Pages vues", "events_clean", "SELECT\n  *\nFROM\n  analytic_events\nWHERE\n  event = 'Page Viewed'"),
            ("Comptes - enrichis", "accounts_enriched", SQL_ENRICHIS)]
NOM_LIVE = "Événements transformés"   # créée pendant la prise (table events_transformed)
TAGS = {"daily": "tous les jours", "hourly": "toutes les heures", "weekly": "toutes les semaines", "monthly": "tous les mois"}
NOMS_TABLES = {"accounts": "Comptes", "analytic_events": "Événements analytiques", "feedback": "Avis", "invoices": "Factures",
               "orders": "Commandes", "people": "Personnes", "products": "Produits", "reviews": "Évaluations",
               "events_transformed": "Événements transformés", "accounts_enriched": "Comptes enrichis"}
NOMS_CHAMPS = {"accounts_enriched": {"id": "ID", "acct_name": "Nom du compte", "last_active_at": "Dernière activité",
                                     "source_clean": "Source nettoyée", "created_at": "Date de création", "legacy_plan": "Ancienne offre",
                                     "active_subscription": "Abonnement actif", "seats": "Licences"}}


def tables_db(db):
    return {t['name']: t for t in api('GET', f"/database/{db}/metadata")['tables']}


def sync(db, attendu=(), absent=()):
    api('POST', f"/database/{db}/sync_schema", {})
    for i in range(60):
        T = tables_db(db)
        if all(n in T for n in attendu) and not any(n in T for n in absent): return T
        time.sleep(2)
    raise SystemExit(f"sync : {attendu} {absent} non atteints")


def traduire(db):
    T = tables_db(db)
    for n, t in T.items():
        if n in NOMS_TABLES and t['display_name'] != NOMS_TABLES[n]:
            api('PUT', f"/table/{t['id']}", {"display_name": NOMS_TABLES[n]})
        for f in t['fields']:
            nom = NOMS_CHAMPS.get(n, {}).get(f['name'])
            if nom and f['display_name'] != nom:
                api('PUT', f"/field/{f['id']}", {"display_name": nom})
    return T


def objets(ids):
    """état de départ d'une prise : 4 transformations, pas de « Événements transformés » ni de sa table"""
    db = ids['db']
    # comptes neufs des prises précédentes désactivés (sinon ils s'accumulent dans la liste « Propriétaire »)
    for u in api('GET', '/user')['data']:
        if u['email'].startswith('metabot') and u['email'].endswith('@example.com'):
            api('DELETE', f"/user/{u['id']}")
    for tg in api('GET', '/transform-tag'):
        if tg.get('built_in_type') in TAGS and tg['name'] != TAGS[tg['built_in_type']]:
            api('PUT', f"/transform-tag/{tg['id']}", {"name": TAGS[tg['built_in_type']]})
    existantes = {t['name']: t for t in api('GET', '/transform')}
    for t in existantes.values():
        if t['name'] not in [n for n, _, _ in TRANSFOS]:
            api('DELETE', f"/transform/{t['id']}")
    psql("DROP TABLE IF EXISTS events_transformed")
    T = sync(db, absent=('events_transformed',))
    # « Comptes - enrichis » lit events_transformed : sa table de sortie est construite une fois, à la première préparation
    if 'accounts_enriched' not in T:
        psql("CREATE TABLE events_transformed AS " + SQL_EVENEMENTS)
        psql("CREATE TABLE accounts_enriched AS " + SQL_ENRICHIS)
        psql("DROP TABLE events_transformed")
        T = sync(db, attendu=('accounts_enriched',), absent=('events_transformed',))
    out = {}
    for nom, cible, sql in TRANSFOS:
        t = existantes.get(nom)
        if not t:
            if cible == 'accounts_enriched':   # table déjà là : on la renomme le temps de créer la transformation
                psql("ALTER TABLE accounts_enriched RENAME TO accounts_enriched_tmp")
                sync(db, absent=('accounts_enriched',))
            t = api('POST', '/transform', {"name": nom, "source": {"type": "query", "query": {"database": db, "type": "native",
                    "native": {"query": sql}}}, "target": {"type": "table", "schema": "public", "name": cible}})
            if cible == 'accounts_enriched':
                psql("ALTER TABLE accounts_enriched_tmp RENAME TO accounts_enriched")
                sync(db, attendu=('accounts_enriched',))
        out[cible] = t['id']
    T = traduire(db)
    # métadonnées de « Comptes enrichis » réglées pendant la prise (propriétaire, couche de visibilité, style de date) : remises à zéro
    te = T['accounts_enriched']['id']
    api('PUT', f"/table/{te}", {"owner_user_id": None, "data_layer": "internal"})
    for fd in T['accounts_enriched']['fields']:
        if fd.get('settings'):
            api('PUT', f"/field/{fd['id']}", {"settings": None})
    # segment et mesure de l'original sur « Comptes enrichis » (Active users, LTV), noms traduits
    te = T['accounts_enriched']['id']; F = {f['name']: f['id'] for f in T['accounts_enriched']['fields']}
    f = lambda n: ["field", F[n], None]
    q = lambda inner: {"database": db, "type": "query", "query": dict({"source-table": te}, **inner)}
    if not [x for x in api('GET', '/segment') if x['table_id'] == te and not x.get('archived')]:
        api('POST', '/segment', {"name": "Utilisateurs actifs", "description": "Utilisateurs actifs", "table_id": te, "definition": q({"filter": [
            "and", ["time-interval", f('last_active_at'), -12, "month"], ["=", f('active_subscription'), True], ["!=", f('id'), 99999],
            ["=", f('legacy_plan'), False]]})})
    if not [x for x in api('GET', '/measure') if x['table_id'] == te and not x.get('archived')]:
        api('POST', '/measure', {"name": "LTV", "description": "LTV", "table_id": te, "definition": q({"aggregation": [["aggregation-options",
            ["*", ["sum", ["case", [[f('legacy_plan'), ["*", f('seats'), 350]]], {"default": ["*", f('seats'), 500]}]], 12],
            {"name": "LTV", "display-name": "LTV"}]]})})
    # question en erreur (capture B de l'introduction : « pourquoi ce graphique est cassé ? »)
    nom_err = "Enquête janv. 2023 - modèle - final"
    err = next((c for c in api('GET', '/card?f=all') if c['name'] == nom_err and not c.get('archived')), None)
    if not err:
        err = api('POST', '/card', {"name": nom_err, "collection_id": None, "display": "table", "visualization_settings": {},
                  "dataset_query": {"database": db, "type": "native", "native": {"query": 'SELECT source."Question 4521_id", count(*)\nFROM accounts AS source\nGROUP BY 1', "template-tags": {}}}})
    ids['question_erreur'] = err['id']
    ids['transforms'] = out
    ids['tables'] = {n: t['id'] for n, t in T.items()}
    return ids


if __name__ == '__main__' and '--reset' in sys.argv:
    ids = json.load(open(ids_path)); postgres()
    ids = objets(ids)
    json.dump(ids, open(ids_path, 'w'), indent=1)
    print('reset ok', ids)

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
    ids = {"db": db['id'], "sample": ech['id']}
    api('PUT', '/user/1', {"first_name": "Camille", "last_name": "Martin"})   # « Admin Person » de l'original
    api('PUT', '/setting/transforms-enabled', {"value": True})
    ids = objets(ids)
    json.dump(ids, open(ids_path, 'w'), indent=1)
    print('ok', ids)
