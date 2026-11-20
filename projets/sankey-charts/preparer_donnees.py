#!/usr/bin/env python3
"""Données propres à CETTE vidéo (051 « Sankey charts | Metabase tutorial »).

L'original part de deux objets qui existent déjà dans « Our analytics » :
  1. la question « User flow » (Source / Target / Count, 10 lignes) affichée en Sankey ;
  2. le modèle « User Page Views » (506 vues de pages : ID, View At, Page Path, Referer Path, Os, Time Engaged,
     Location, Is Returning). Résumé « Nombre par Referer Path et Page Path », il redonne les 10 mêmes couples.
Ni l'un ni l'autre n'est dans la base d'exemple : PostgreSQL frère (base « Analyse du site », table vues_pages),
noms et valeurs traduits (/home -> /accueil, Home -> Accueil…).

  python3 preparer_donnees.py            # création (idempotent) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime les questions enregistrées par la prise
"""
import datetime, json, os, random, subprocess, sys, time, urllib.request, uuid
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
PG, PORT = 'pg-sankey', 5435


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card'):
        if c['id'] not in (ids['parcours'], ids['modele'], ids['categories']):
            api('DELETE', f"/card/{c['id']}")
    print('reset ok'); sys.exit()

# ---------------------------------------------------------------- 1. données (couples de l'original, mêmes effectifs)
PAGES = {'home': 'accueil', 'category': 'categorie', 'search': 'recherche', 'view': 'produit', 'cart': 'panier',
         'checkout': 'paiement', 'help': 'aide', 'login': 'connexion', 'logout': 'deconnexion'}
NOMS = {'home': 'Accueil', 'category': 'Catégorie', 'search': 'Recherche', 'view': 'Produit', 'cart': 'Panier',
        'checkout': 'Paiement', 'help': 'Aide', 'login': 'Connexion', 'logout': 'Déconnexion'}
# ordre des lignes de « User flow » dans l'original
COUPLES = [('category', 'view', 88), ('search', 'view', 63), ('home', 'search', 55), ('cart', 'logout', 18),
           ('checkout', 'logout', 27), ('cart', 'help', 25), ('cart', 'checkout', 42), ('home', 'category', 78),
           ('login', 'cart', 30), ('view', 'cart', 80)]
OS_ = ['Linux', 'macOS', 'Windows', 'iOS', 'Android OS']
PAYS = ['États-Unis', 'Belgique', 'Costa Rica', 'Espagne', 'Chine', 'Pakistan', 'Mexique', 'France', 'Royaume-Uni', 'Inde',
        'Vietnam', 'Indonésie', 'Italie', 'Turquie', 'Singapour', 'Brésil', 'Ukraine', 'Irlande', 'Canada', 'Allemagne', 'Japon']


def generer():
    rnd = random.Random(51)
    lignes = []
    for src, dst, n in COUPLES:
        for _ in range(n):
            lignes.append([dst, src])
    rnd.shuffle(lignes)
    t0 = datetime.datetime(2023, 12, 5, 10, 48, 33)
    pas = (datetime.datetime(2024, 11, 28) - t0) / len(lignes)
    out = []
    for i, (dst, src) in enumerate(lignes):
        quand = t0 + pas * i + datetime.timedelta(seconds=rnd.randint(0, 3600))
        out.append((str(uuid.UUID(int=rnd.getrandbits(128))).upper(), quand.strftime('%Y-%m-%d %H:%M:%S'), '/' + PAGES[dst],
                    '/' + PAGES[src], rnd.choice(OS_), max(24, min(34, round(rnd.gauss(29.5, 1.6)))), rnd.choice(PAYS),
                    'true' if rnd.random() < 0.3 else 'false'))
    return out


if subprocess.run(['docker', 'inspect', PG], capture_output=True).returncode:
    subprocess.run(['docker', 'run', '-d', '--name', PG, '--network', 'host', '-e', 'POSTGRES_PASSWORD=exemple', '-e', 'POSTGRES_DB=analyse',
                    '-e', f'PGPORT={PORT}', 'mirror.gcr.io/library/postgres:16-alpine'], check=True)
subprocess.run(['docker', 'start', PG], capture_output=True)
while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)
time.sleep(2)


def psql(sql, stdin=None):
    return subprocess.run(['docker', 'exec', '-i', PG, 'psql', '-q', '-t', '-A', '-v', 'ON_ERROR_STOP=1', '-p', str(PORT), '-U', 'postgres',
                           '-d', 'analyse', '-c', sql], input=stdin, capture_output=True, text=True, check=True).stdout


psql("""CREATE TABLE IF NOT EXISTS vues_pages (id text PRIMARY KEY, vue_le timestamp, chemin_page text, chemin_provenance text,
  os text, temps_engagement integer, pays text, visiteur_recurrent boolean);
CREATE TABLE IF NOT EXISTS parcours (ordre integer PRIMARY KEY, source text, cible text, nombre integer);""")
if psql("SELECT count(*) FROM vues_pages").strip() == '0':
    psql("COPY vues_pages FROM STDIN WITH (FORMAT csv)", '\n'.join(','.join(f'"{x}"' if isinstance(x, str) else str(x) for x in r)
                                                                  for r in generer()) + '\n')
    psql("COPY parcours FROM STDIN WITH (FORMAT csv)", '\n'.join(f'{i},{NOMS[s]},{NOMS[d]},{n}' for i, (s, d, n) in enumerate(COUPLES)) + '\n')
print('postgres :', psql("SELECT (SELECT count(*) FROM vues_pages), (SELECT count(*) FROM parcours)").split())

# ---------------------------------------------------------------- 2. base Metabase
db = next((d for d in api('GET', '/database')['data'] if d['engine'] == 'postgres' and d['details'].get('port') == PORT), None)
if not db:
    db = api('POST', '/database', {"engine": "postgres", "name": "Analyse du site", "details": {"host": "localhost", "port": PORT,
             "dbname": "analyse", "user": "postgres", "password": "exemple", "ssl": False}, "is_full_sync": True})
for i in range(90):
    tables = api('GET', f"/database/{db['id']}/metadata")['tables']
    if {t['name'] for t in tables} >= {'vues_pages', 'parcours'} and all(t.get('initial_sync_status') == 'complete' for t in tables): break
    time.sleep(2)
T = {t['name']: t for t in tables}
F = {(t['name'], f['name']): f['id'] for t in tables for f in t['fields']}
COLS = {'id': 'ID', 'vue_le': 'Vue le', 'chemin_page': 'Chemin de la page', 'chemin_provenance': 'Chemin de provenance',
        'os': 'OS', 'temps_engagement': "Temps d'engagement", 'pays': 'Pays', 'visiteur_recurrent': 'Visiteur récurrent'}
for c, nom in COLS.items():
    api('PUT', f"/field/{F[('vues_pages', c)]}", {"display_name": nom})
api('PUT', f"/field/{F[('vues_pages', 'id')]}", {"display_name": "ID", "semantic_type": "type/PK"})
api('PUT', f"/field/{F[('vues_pages', 'chemin_page')]}", {"display_name": COLS['chemin_page'], "semantic_type": "type/Category"})
api('PUT', f"/field/{F[('vues_pages', 'chemin_provenance')]}", {"display_name": COLS['chemin_provenance'], "semantic_type": "type/Category"})
api('PUT', f"/table/{T['vues_pages']['id']}", {"display_name": "Vues pages"})
api('PUT', f"/table/{T['parcours']['id']}", {"display_name": "Parcours"})
for c, nom in {'source': 'Source', 'cible': 'Cible', 'nombre': 'Nombre'}.items():
    api('PUT', f"/field/{F[('parcours', c)]}", {"display_name": nom, **({"semantic_type": "type/Quantity"} if c == 'nombre' else {})})
api('PUT', f"/field/{F[('vues_pages', 'vue_le')]}", {"settings": {"date_style": "D/M/YYYY", "time_style": "HH:mm"}})

ids = json.load(open(ids_path)) if os.path.exists(ids_path) else {}
existants = {c['id'] for c in api('GET', '/card')}
VP = T['vues_pages']['id']
if ids.get('modele') not in existants:
    m = api('POST', '/card', {"name": "Vues de pages utilisateurs", "type": "model", "display": "table", "collection_id": None,
        "visualization_settings": {}, "dataset_query": {"database": db['id'], "type": "query", "query": {
            "source-table": VP, "order-by": [["asc", ["field", F[('vues_pages', 'vue_le')], None]]]}}})
    ids['modele'] = m['id']
if ids.get('parcours') not in existants:
    PA = T['parcours']['id']
    q = api('POST', '/card', {"name": "Parcours utilisateur", "display": "sankey", "collection_id": None,
        "dataset_query": {"database": db['id'], "type": "query", "query": {"source-table": PA,
            "fields": [["field", F[('parcours', c)], None] for c in ('source', 'cible', 'nombre')],
            "order-by": [["asc", ["field", F[('parcours', 'ordre')], None]]]}},
        "visualization_settings": {"sankey.source": "source", "sankey.target": "cible", "sankey.value": "nombre"}})
    ids['parcours'] = q['id']
# 3. « Category to source » : base d'exemple, nombre de commandes par Product → Category et User → Source (4 × 5 = 20 lignes)
ORDERS, USER_ID, PRODUCT_ID, CATEGORY, SOURCE = 2, 11, 14, 18, 30   # base d'exemple 0.65.6.2 (vérifier query_metadata)
ech = next(d for d in api('GET', '/database')['data'] if d.get('is_sample'))
if ids.get('categories') not in existants:
    q = api('POST', '/card', {"name": "Catégorie vers source", "display": "sankey", "collection_id": None,
        "dataset_query": {"database": ech['id'], "type": "query", "query": {"source-table": ORDERS, "aggregation": [["count"]],
            "breakout": [["field", CATEGORY, {"source-field": PRODUCT_ID}], ["field", SOURCE, {"source-field": USER_ID}]]}},
        "visualization_settings": {"sankey.source": "CATEGORY", "sankey.target": "SOURCE", "sankey.value": "count"}})
    ids['categories'] = q['id']
ids.update({"db": db['id'], "table": VP, "champs": {f"{t}.{c}": i for (t, c), i in F.items()}})
json.dump(ids, open(ids_path, 'w'), indent=1, ensure_ascii=False)
print('ok', json.dumps({k: ids[k] for k in ('db', 'table', 'modele', 'parcours', 'categories')}))
