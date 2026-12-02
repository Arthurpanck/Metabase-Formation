#!/usr/bin/env python3
"""Audit A3 (refonte « Importer un fichier Excel ou CSV », Débutant) : passages Metabase refilmés avec un compte NON
administrateur (config.json > utilisateur.admin = false, groupe « Importeurs CSV »). Différences avec le projet d'origine
how-to-work-with-csvs-in-metabase : à chaque --reset, les imports sont DÉJÀ activés (base « PostgreSQL », schéma public),
le groupe « Importeurs CSV » a « Peut voir » + « Constructeur de requêtes et natif » sur cette base et peut organiser la
collection « Zone de dépôt » : c'est ce qu'il faut à un utilisateur ordinaire pour importer (doc_fr/exploration-and-organization/uploads).

Texte d'origine :
Données propres à CETTE vidéo (022, « How to work with CSVs in Metabase »).

L'original montre tout le parcours d'import : uploads DÉSACTIVÉS au départ, collection « Data dropzone » vide, base PostgreSQL
connectée (tables Products, Users, Sample Data), groupe « CSV Uploaders ». On recrée cet état :
  - conteneur PostgreSQL local `csvpg` (port 5433, base `entrepot`) avec trois tables existantes : produits, utilisateurs, ventes ;
  - base Metabase « PostgreSQL » ; collection « Zone de dépôt » (vide) ; groupe « Importeurs CSV » ;
  - autorisations de départ sur PostgreSQL : All Users et Importeurs CSV à « Non » pour « Créer des requêtes »
    (la démo passe Importeurs CSV à « Constructeur de requêtes et natif ») ;
  - uploads désactivés ; les deux fichiers CSV de la démo dans csv/ (générés ici, déterministes).

  python3 preparer_donnees.py            # tout créer -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime modèles et tables importés, désactive les uploads,
                                         # remet les autorisations de départ
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import csv, datetime, json, os, random, subprocess, sys, time, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
PG, PORT, PGDB = 'csvpg', 5433, 'entrepot'
COLLECTION, GROUPE, BASE = 'Zone de dépôt', 'Importeurs CSV', 'PostgreSQL'
CSV1, CSV2 = 'Exemple-commandes.csv', 'Exemple-commandes-extra.csv'   # -> modèle « Exemple Commandes »

def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t

def psql(sql):
    return subprocess.run(['docker', 'exec', PG, 'psql', '-U', 'postgres', '-p', str(PORT), '-d', PGDB, '-tAc', sql],
                          capture_output=True, text=True, check=True).stdout

# ---------- fichiers CSV (18 premières lignes = celles de l'original, traduites ; le reste généré) ----------
CAT = {"Mixeur": "Maison et cuisine", "Livre de cuisine": "Livres", "Puzzle": "Jouets", "Appareil photo": "Électronique",
       "Roman": "Livres", "Casque audio": "Électronique", "Aspirateur": "Maison et cuisine", "T-shirt": "Vêtements",
       "Jeu de société": "Jouets", "Jean": "Vêtements", "Science-fiction": "Livres"}
PAYS = ["France", "Australie", "États-Unis", "Canada", "Allemagne", "Royaume-Uni"]
PAIE = ["Carte bancaire", "Virement", "PayPal", "Carte cadeau"]
DEBUT = [("Mixeur", "2024-06-28", 5, 157.32, "France", "Carte bancaire"), ("Livre de cuisine", "2024-08-24", 2, 110.44, "France", "Carte bancaire"),
         ("Puzzle", "2024-05-28", 2, 217.42, "Australie", "Virement"), ("Appareil photo", "2025-01-27", 4, 122.71, "États-Unis", "PayPal"),
         ("Appareil photo", "2024-08-13", 4, 39.93, "France", "Carte cadeau"), ("Roman", "2024-12-08", 3, 69.2, "Canada", "Carte cadeau"),
         ("Casque audio", "2025-04-16", 3, 105.02, "Canada", "Carte bancaire"), ("Aspirateur", "2024-09-26", 4, 262.58, "Australie", "Virement"),
         ("T-shirt", "2025-02-28", 1, 22.18, "France", "Virement"), ("Casque audio", "2024-10-18", 2, 100.24, "Allemagne", "Virement"),
         ("Puzzle", "2025-02-08", 3, 233.83, "Allemagne", "Virement"), ("T-shirt", "2025-01-28", 2, 40.78, "France", "Carte cadeau"),
         ("Aspirateur", "2024-08-07", 2, 173.04, "Royaume-Uni", "Virement"), ("T-shirt", "2024-10-04", 4, 233.43, "Australie", "Carte cadeau"),
         ("Aspirateur", "2024-08-22", 2, 23.3, "Royaume-Uni", "PayPal"), ("Appareil photo", "2024-07-13", 1, 225.14, "Australie", "Carte cadeau"),
         ("Roman", "2024-06-08", 2, 287.04, "Canada", "Carte bancaire"), ("Jeu de société", "2024-12-12", 5, 108.47, "Australie", "PayPal"),
         ("Jean", "2024-11-14", 3, 152.6, "France", "PayPal"), ("Science-fiction", "2024-09-10", 4, 202.0, "États-Unis", "Carte bancaire"),
         ("Science-fiction", "2024-10-28", 2, 47.32, "Allemagne", "Virement")]
EN_TETES = ["ID commande", "ID client", "Produit", "Catégorie", "Date commande", "Quantité", "Prix unitaire", "Prix total", "Pays", "Paiement"]

def lignes(n0, n, graine):
    rnd, d0 = random.Random(graine), datetime.date(2024, 5, 1)
    out = []
    for i in range(n0, n0 + n):
        if i <= len(DEBUT):
            p, d, q, pu, pays, paie = DEBUT[i - 1]
        else:
            p = rnd.choice(list(CAT)); d = (d0 + datetime.timedelta(days=rnd.randrange(350))).isoformat()
            q = rnd.randint(1, 5); pu = round(rnd.uniform(15, 290), 2); pays = rnd.choice(PAYS); paie = rnd.choice(PAIE)
        out.append([f"ORD2025{i:04d}", f"CUST{i:03d}", p, CAT[p], d, q, f"{pu:.2f}".replace('.', ','), f"{q * pu:.2f}".replace('.', ','), pays, paie])
    return out

def ecrire_csv():
    os.makedirs(os.path.join(HERE, 'csv'), exist_ok=True)
    for nom, n0, n, g in [(CSV1, 1, 330, 22), (CSV2, 331, 115, 23)]:
        with open(os.path.join(HERE, 'csv', nom), 'w', newline='', encoding='utf-8') as f:
            w = csv.writer(f); w.writerow(EN_TETES); w.writerows(lignes(n0, n, g))

def autorisations_depart(ids):
    g = api('GET', '/permissions/graph')
    db = str(ids['db'])
    for gid in (str(ids['all_users']), str(ids['groupe'])):
        g['groups'].setdefault(gid, {})[db] = {"view-data": "unrestricted", "create-queries": "no"}
    api('PUT', '/permissions/graph', {"groups": {k: v for k, v in g['groups'].items() if k in (str(ids['all_users']), str(ids['groupe']))},
                                      "revision": g['revision']})

def autorisations_import(ids):
    g = api('GET', '/permissions/graph')
    db = str(ids['db'])
    g['groups'].setdefault(str(ids['all_users']), {})[db] = {"view-data": "unrestricted", "create-queries": "no"}
    g['groups'].setdefault(str(ids['groupe']), {})[db] = {"view-data": "unrestricted", "create-queries": "query-builder-and-native"}
    api('PUT', '/permissions/graph', {"groups": {k: v for k, v in g['groups'].items() if k in (str(ids['all_users']), str(ids['groupe']))},
                                      "revision": g['revision']})
    c = api('GET', '/collection/graph')
    c['groups'].setdefault(str(ids['groupe']), {})[str(ids['collection'])] = 'write'
    api('PUT', '/collection/graph', {"groups": {str(ids['groupe']): c['groups'][str(ids['groupe'])]}, "revision": c['revision']})

def reset(ids):
    # modèles / questions de la collection (supprimés définitivement)
    for c in api('GET', f"/collection/{ids['collection']}/items")['data']:
        if c['model'] in ('dataset', 'card'): api('DELETE', f"/card/{c['id']}")
    # tables importées (préfixe = nom du fichier) : supprimées dans PostgreSQL puis resynchronisation
    for t in psql("select tablename from pg_tables where schemaname='public' and tablename like 'exemple_commandes%'").split():
        psql(f'drop table "{t}"')
    api('POST', f"/database/{ids['db']}/sync_schema")
    # imports déjà activés par l'administrateur (hors champ) ; le groupe peut importer et organiser « Zone de dépôt »
    api('PUT', '/setting/uploads-settings', {"value": {"db_id": ids['db'], "schema_name": "public", "table_prefix": None}})
    autorisations_import(ids)
    time.sleep(3)
    api('POST', '/search/force-reindex', {})

if '--reset' in sys.argv:
    ids = json.load(open(ids_path)); reset(ids); print('reset ok'); sys.exit()

ecrire_csv()
# 0. formats à la française (« 1 050,32 », « 28 juin, 2024 ») ; ATTENTION : l'import CSV lit les nombres avec ces séparateurs,
#    d'où les prix « 157,32 » (entre guillemets) dans les fichiers : avec « 157.32 », la colonne serait importée en texte
api('PUT', '/setting/custom-formatting', {"value": {"type/Temporal": {"date_style": "D MMMM, YYYY", "date_abbreviate": False},
                                                   "type/Number": {"number_separators": ", "}}})
# 1. PostgreSQL (conteneur frère, réseau hôte) + tables déjà présentes dans l'original (Products, Users, Sample Data)
if subprocess.run(['docker', 'inspect', PG], capture_output=True).returncode:
    subprocess.run(['docker', 'run', '-d', '--name', PG, '--network', 'host', '-e', 'POSTGRES_PASSWORD=csv', '-e', f'POSTGRES_DB={PGDB}',
                    '-e', f'PGPORT={PORT}', 'mirror.gcr.io/library/postgres:16-alpine'], check=True)
subprocess.run(['docker', 'start', PG], capture_output=True)
while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)
psql("""create table if not exists produits(id int primary key, nom text, categorie text, prix numeric);
insert into produits values (1,'Mixeur','Maison et cuisine',157.32),(2,'Roman','Livres',69.2),(3,'Puzzle','Jouets',217.42) on conflict do nothing;
create table if not exists utilisateurs(id int primary key, nom text, pays text);
insert into utilisateurs values (1,'Alex','France'),(2,'Sam','Canada') on conflict do nothing;
create table if not exists ventes(id int primary key, produit_id int, quantite int);
insert into ventes values (1,1,5),(2,2,3) on conflict do nothing;""")
# 2. base Metabase « PostgreSQL »
db = next((d for d in api('GET', '/database')['data'] if d['name'] == BASE), None)
if not db:
    db = api('POST', '/database', {"engine": "postgres", "name": BASE, "details": {"host": "localhost", "port": PORT, "dbname": PGDB,
             "user": "postgres", "password": "csv", "ssl": False}, "is_full_sync": True})
# 3. collection « Zone de dépôt » (premier niveau)
col = next((c for c in api('GET', '/collection') if c.get('name') == COLLECTION and not c.get('archived')), None)
if not col:
    col = api('POST', '/collection', {"name": COLLECTION, "parent_id": None})
# 4. groupe « Importeurs CSV »
grp = next((g for g in api('GET', '/permissions/group') if g['name'] == GROUPE), None)
if not grp:
    grp = api('POST', '/permissions/group', {"name": GROUPE})
all_users = next(g for g in api('GET', '/permissions/group') if g['name'] == 'All Users')
ids = {"db": db['id'], "collection": col['id'], "groupe": grp['id'], "all_users": all_users['id']}
json.dump(ids, open(ids_path, 'w'))
reset(ids)
print('ok', ids)
