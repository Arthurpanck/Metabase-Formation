#!/usr/bin/env python3
"""Données propres à CETTE vidéo (027 « Add more context in your tooltips »).

L'original montre deux questions NON enregistrées :
  1. « 5 metrics by Account → Country » sur la table Invoices de la base d'exemple (rien à créer : URL ad hoc) ;
  2. « 6 metrics by User Table - user_id → Date: Week » sur un import CSV (« Analytics Data Warehouse / uploads /
     Home Page Table + User Table ») : l'entonnoir e-commerce public (90 400 visiteurs, janvier-avril 2015).
     On le recrée dans un PostgreSQL frère (base « Entrepôt de données analytiques », schéma « uploads »), avec
     les valeurs HEBDOMADAIRES lues sur les étiquettes de l'original (visiteurs, ordinateur / mobile, % recherche,
     % paiement, % confirmation), noms traduits.

  python3 preparer_donnees.py            # création (idempotent) -> ids.json (+ URL des deux questions ad hoc)
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions enregistrées par erreur
"""
import base64, datetime, io, json, os, random, subprocess, sys, time, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
PG, PORT = 'pg-entonnoir', 5434


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


if '--reset' in sys.argv:
    for c in api('GET', '/card'):
        api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

# ---------------------------------------------------------------- 1. données de l'entonnoir (semaines commençant le dimanche)
SEMAINES = [datetime.date(2014, 12, 28) + datetime.timedelta(weeks=i) for i in range(18)]
# visiteurs / ordinateur : étiquettes lues sur l'original (1 semaine sur 2) ; les autres semaines par lecture de la courbe
VIS = [2193, 5074, 5109, 5098, 5131, 5690, 5607, 5618, 5647, 5088, 5125, 5052, 5140, 5281, 5296, 5152, 5288, 3821]
ORD = [1484, None, 3369, None, 3432, None, 3710, None, 3762, None, 3426, None, 3387, None, 3517, None, 3548, 2505]
REC = [59.5, 59.7, 60.2, 59.5, 60.7, 60.5, 60.3, 60.6, 60.8, 38.8, 39.6, 39.9, 39.4, 38.3, 40.5, 40.4, 40.81, 39.81]
PAI = [10.2, 9.9, 10.6, 11.0, 10.9, 10.4, 10.7, 11.3, 10.3, 3.0, 3.1, 2.8, 2.4, 2.7, 2.6, 2.766, 2.364, 2.8]
CONF = [0.8, 0.9, 0.7, 0.9, 0.8, 0.79, 0.7, 0.7, 0.8, 0.3, 0.2, 0.2, 0.1, 0.2, 0.3, 0.1165, 0.227, 0.105]
# (variations semaine / semaine des infobulles de l'original : 19-25 avril +94 % de confirmations, 26 avril -54 % / +18 % / -2,5 %)
DEBUT, FIN = datetime.date(2015, 1, 1), datetime.date(2015, 4, 30)

def generer():
    rnd = random.Random(51)
    accueil, utilisateurs, uid = [], [], 450000
    for i, s in enumerate(SEMAINES):
        jours = [s + datetime.timedelta(days=k) for k in range(7) if DEBUT <= s + datetime.timedelta(days=k) <= FIN]
        v = VIS[i]; o = ORD[i] if ORD[i] is not None else round(v * 0.6655)
        nr, np_, nc = round(v * REC[i] / 100), round(v * PAI[i] / 100), round(v * CONF[i] / 100)
        lignes = []
        for k in range(v):
            uid += rnd.randint(1, 9)
            lignes.append(uid)
        rnd.shuffle(lignes)
        appareils = ['Ordinateur'] * o + ['Mobile'] * (v - o); rnd.shuffle(appareils)
        for k, u in enumerate(lignes):   # entonnoir emboîté : confirmation ⊂ paiement ⊂ recherche
            accueil.append((u, 'page_accueil', k < nr, k < np_, k < nc))
            utilisateurs.append((u, jours[k % len(jours)].isoformat(), appareils[k], rnd.choice(['Femme', 'Homme'])))
    return accueil, utilisateurs

if subprocess.run(['docker', 'inspect', PG], capture_output=True).returncode:
    subprocess.run(['docker', 'run', '-d', '--name', PG, '--network', 'host', '-e', 'POSTGRES_PASSWORD=exemple', '-e', 'POSTGRES_DB=entrepot',
                    '-e', f'PGPORT={PORT}', 'mirror.gcr.io/library/postgres:16-alpine'], check=True)
subprocess.run(['docker', 'start', PG], capture_output=True)
while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)
time.sleep(2)

def psql(sql, stdin=None):
    return subprocess.run(['docker', 'exec', '-i', PG, 'psql', '-q', '-t', '-A', '-v', 'ON_ERROR_STOP=1', '-p', str(PORT), '-U', 'postgres',
                           '-d', 'entrepot', '-c', sql], input=stdin, capture_output=True, text=True, check=True).stdout

psql("""CREATE SCHEMA IF NOT EXISTS uploads;
CREATE TABLE IF NOT EXISTS uploads.table_page_accueil (user_id bigint PRIMARY KEY, page text, recherche boolean, paiement boolean,
  confirmation_paiement boolean);
CREATE TABLE IF NOT EXISTS uploads.table_utilisateurs (id_utilisateur bigint PRIMARY KEY, date date, appareil text, sexe text);""")
if psql("SELECT count(*) FROM uploads.table_page_accueil").strip() == '0':
    a, u = generer()
    psql("COPY uploads.table_page_accueil FROM STDIN WITH (FORMAT csv)", '\n'.join(','.join(str(x).lower() if isinstance(x, bool) else str(x) for x in r) for r in a) + '\n')
    psql("COPY uploads.table_utilisateurs FROM STDIN WITH (FORMAT csv)", '\n'.join(','.join(map(str, r)) for r in u) + '\n')
print('postgres :', psql("SELECT (SELECT count(*) FROM uploads.table_page_accueil), (SELECT count(*) FROM uploads.table_utilisateurs)").split())

# ---------------------------------------------------------------- 2. base Metabase
NOM_DB = "Entrepôt de données analytiques"
db = next((d for d in api('GET', '/database')['data'] if d['engine'] == 'postgres' and d['details'].get('port') == PORT), None)
if not db:
    db = api('POST', '/database', {"engine": "postgres", "name": NOM_DB, "details": {"host": "localhost", "port": PORT,
             "dbname": "entrepot", "user": "postgres", "password": "exemple", "ssl": False, "schema-filters-type": "inclusion",
             "schema-filters-patterns": "uploads"}, "is_full_sync": True})
for i in range(90):
    tables = api('GET', f"/database/{db['id']}/metadata")['tables']
    if {t['name'] for t in tables} >= {'table_page_accueil', 'table_utilisateurs'} and all(t.get('initial_sync_status') == 'complete' for t in tables): break
    time.sleep(2)
T = {t['name']: t for t in tables}
F = {(t['name'], f['name']): f['id'] for t in tables for f in t['fields']}
api('PUT', f"/table/{T['table_page_accueil']['id']}", {"display_name": "Table Page d'accueil"})
api('PUT', f"/table/{T['table_utilisateurs']['id']}", {"display_name": "Table Utilisateurs"})
for (t, c), nom in {('table_page_accueil', 'user_id'): 'user_id', ('table_page_accueil', 'confirmation_paiement'): 'Confirmation paiement',
                    ('table_utilisateurs', 'id_utilisateur'): 'ID utilisateur'}.items():
    api('PUT', f"/field/{F[(t, c)]}", {"display_name": nom})
api('POST', '/search/force-reindex', {})

# ---------------------------------------------------------------- 3. questions ad hoc (URL encodées, jamais enregistrées)
def url(card):
    return '/question#' + base64.b64encode(json.dumps(card, ensure_ascii=False).encode()).decode()

INV, PAYMENT, ACCOUNT_ID, COUNTRY = 8, 64, 66, 56   # base d'exemple 0.65 (vérifier /api/table/8/query_metadata)
def cle(n): return json.dumps(["name", n], separators=(',', ':'))   # clé de colonne des réglages (sans espace)
q1 = {"dataset_query": {"database": 1, "type": "query", "query": {"source-table": INV,
        "aggregation": [["aggregation-options", ["sum", ["field", PAYMENT, None]], {"name": "total", "display-name": "Chiffre d'affaires total"}],
                        ["aggregation-options", ["count"], {"name": "commandes", "display-name": "Commandes"}],
                        ["avg", ["field", PAYMENT, None]], ["min", ["field", PAYMENT, None]], ["max", ["field", PAYMENT, None]]],
        "breakout": [["field", COUNTRY, {"source-field": ACCOUNT_ID}]],
        "order-by": [["desc", ["aggregation", 0]]], "limit": 20}},
      "display": "bar", "displayIsLocked": True,
      "visualization_settings": {"graph.dimensions": ["COUNTRY"], "graph.metrics": ["total"], "graph.show_values": True,
                                 "graph.label_value_formatting": "compact",
                                 # 0.65 : liste vide par défaut ; l'original (0.51) part avec les 4 autres métriques (puces Average, Min, Max, Orders)
                                 "graph.tooltip_columns": [cle("avg"), cle("min"), cle("max"), cle("commandes")],
                                 "series_settings": {"total": {"color": "#509EE3"}},
                                 "column_settings": {cle("total"): {"number_style": "currency", "currency": "USD", "currency_style": "symbol"}}}}

J = "Table Utilisateurs - user_id"
def jf(c, opts=None): return ["field", F[('table_utilisateurs', c)], {"join-alias": J, **(opts or {})}]
def hf(c): return ["field", F[('table_page_accueil', c)], None]
METRIQUES = [("confirmation", "Confirmation de paiement", ["share", ["=", hf('confirmation_paiement'), True]]),
             ("paiement", "Paiement", ["share", ["=", hf('paiement'), True]]),
             ("recherche", "Recherche", ["share", ["=", hf('recherche'), True]]),
             ("visiteurs", "Visiteurs", ["count"]),
             ("ordinateur", "Utilisateurs ordinateur", ["count-where", ["=", jf('appareil'), "Ordinateur"]]),
             ("mobile", "Utilisateurs mobile", ["count-where", ["=", jf('appareil'), "Mobile"]])]
COULEURS = {"confirmation": "#88BF4D", "paiement": "#98D9D9", "recherche": "#509EE3", "visiteurs": "#F2A86F",
            "ordinateur": "#F9D45C", "mobile": "#A989C5"}   # couleurs des séries de l'original
q2 = {"dataset_query": {"database": db['id'], "type": "query", "query": {"source-table": T['table_page_accueil']['id'],
        "joins": [{"alias": J, "source-table": T['table_utilisateurs']['id'], "strategy": "left-join", "fields": "none",
                   "condition": ["=", hf('user_id'), jf('id_utilisateur')]}],
        "aggregation": [["aggregation-options", e, {"name": n, "display-name": d}] for n, d, e in METRIQUES],
        "breakout": [jf('date', {"temporal-unit": "week"})]}},
      "display": "line", "displayIsLocked": True,
      "visualization_settings": {"graph.dimensions": ["date"], "graph.metrics": [n for n, _, _ in METRIQUES], "graph.show_values": True,
                                 "graph.y_axis.auto_split": False,   # un seul axe, comme l'original
                                 "series_settings": {n: {"color": c} for n, c in COULEURS.items()},
                                 "column_settings": {**{cle(n): {"number_style": "percent", "decimals": 1}
                                                        for n in ("confirmation", "paiement", "recherche")},
                                                     cle("date"): {"date_style": "D MMMM YYYY"}}}}

json.dump({"db": db['id'], "tables": {k: v['id'] for k, v in T.items()}, "champs": {f"{t}.{c}": i for (t, c), i in F.items()},
           "url_q1": url(q1), "url_q2": url(q2), "q1": q1, "q2": q2}, open(ids_path, 'w'), indent=1, ensure_ascii=False)
print('ok', db['id'], T['table_page_accueil']['id'], T['table_utilisateurs']['id'])
