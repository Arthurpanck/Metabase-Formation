#!/usr/bin/env python3
"""Données propres à CETTE vidéo (061, « How to connect your data source to Metabase »).

L'original filme l'assistant d'installation d'un Metabase NEUF (étape « Ajoutez vos données ») puis connecte une base
PostgreSQL « Taco Shop » qui contient une table « Taco Shop Orders » (2024 ; colonnes Date, Customer ID, Customer, Item,
Price, Quantity, Total ; 6 plats). Les chiffres visibles de l'original sont reproduits exactement :
  - lignes du 1er janvier 2024 en tête de table (Brandi King, Jennifer Ferguson, Matthew Torres…) ;
  - Price : moyenne 8,57, min 5,30, max 13,06 ; Item : 6 valeurs distinctes ;
  - Sum of Total par mois : novembre 123 442,68 (−13,18 % sur octobre), décembre 156 012,28 (+26,38 %) ;
  - décembre par plat : California Burrito 53 911,68 (les autres plats proches de l'original).

  python3 preparer_donnees.py            # conteneur PostgreSQL « tacoshop » (port 6543) + table + contrôles
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : instance Metabase VIERGE « mbneuf » (port 3001)

Le nom d'hôte saisi dans le formulaire (HOTE) est un alias local ajouté au /etc/hosts du conteneur Metabase : aucun
identifiant réel n'apparaît à l'écran.
"""
import datetime as dt, io, random, subprocess, sys, time, urllib.request

PG, PORT, DB = 'tacoshop', 6543, 'postgres'
UTILISATEUR, MOT_DE_PASSE = 'analyste_tacos', 'Tacos-Lecture-2024!'
HOTE = 'db.tacoshop.exemple'
MB, MB_PORT = 'mbneuf', 3001
GRAINE = 71
POIDS_DEBUT = [17, 18, 18, 22, 17, 13]
IMAGE = 'mirror.gcr.io/metabase/metabase:latest'

PRIX = {'3 Rolled Tacos with Guacamole': 730, 'Al Pastor Taco': 550, 'Bean and Cheese Burrito': 850,
        'California Burrito': 1306, 'Fish Taco': 530, 'Ham Breakfast Burrito': 1150}   # centimes
PLATS = list(PRIX)
# total mensuel en centimes (oct. → nov. −13,18 %, nov. → déc. +26,38 % comme l'original)
MOIS = [7_612_000, 8_154_000, 8_930_000, 9_588_000, 10_342_000, 10_966_000, 11_790_000, 12_402_000, 13_214_000,
        14_218_000, 12_344_268, 15_601_228]
# décembre par plat (California Burrito exact, les autres relevés sur le graphique)
DEC = {'California Burrito': 5_391_168, 'Ham Breakfast Burrito': 3_139_500, 'Bean and Cheese Burrito': 2_282_250,
       '3 Rolled Tacos with Guacamole': 1_944_720, 'Al Pastor Taco': 1_490_500}
DEC['Fish Taco'] = MOIS[11] - sum(DEC.values())   # 1 353 090 = 2 553 × 5,30
assert all(DEC[p] % PRIX[p] == 0 for p in DEC)
# lignes de tête relevées sur l'original (1er janvier 2024)
TETE = [('fccd7429-4326-43b5-9d45-ff66b1320bf7', 'Brandi King', 'Ham Breakfast Burrito', 2),
        ('fc836103-5328-4134-8389-1cf8b75ac9fd', 'Jennifer Ferguson', 'Fish Taco', 2),
        ('cfebfe91-a33f-42a5-90b5-0744660834e6', 'Matthew Torres', 'Bean and Cheese Burrito', 1),
        ('cfebfe91-a33f-42a5-90b5-0744660834e6', 'Matthew Torres', 'Fish Taco', 3),
        ('cfebfe91-a33f-42a5-90b5-0744660834e6', 'Matthew Torres', 'California Burrito', 1),
        ('44f07050-4ad7-4eb4-aa59-b48c77a94228', 'Rodney Marsh', 'California Burrito', 1),
        ('44f07050-4ad7-4eb4-aa59-b48c77a94228', 'Rodney Marsh', 'Al Pastor Taco', 3),
        ('9e6332d2-bf37-4b1f-8cfe-22dd36208d57', 'Corey Smith', 'Fish Taco', 1),
        ('9e6332d2-bf37-4b1f-8cfe-22dd36208d57', 'Corey Smith', 'California Burrito', 1)]
PRENOMS = ('Daniel Kristine Paul George Amanda Brian Carla Diego Elena Frank Gloria Henry Irene Jason Karen Luis Maria Nathan '
           'Olivia Peter Rachel Steven Teresa Victor Wendy Adam Bianca Carlos Denise Eric Fiona Gabriel Holly Ivan Julia Kevin '
           'Laura Marcus Nina Oscar Paula Quentin Rosa Samuel Tina Umar Vanessa Walter Ximena Yusuf Zoe').split()
NOMS = ('Burns Adams Castro Johnson Lopez Nguyen Patel Garcia Miller Davis Wilson Moore Taylor Anderson Thomas Jackson White '
        'Harris Martin Thompson Ramirez Lewis Walker Hall Allen Young Hernandez Wright Hill Scott Green Baker Nelson Carter '
        'Mitchell Perez Roberts Turner Phillips Campbell Parker Evans Edwards Collins Stewart Morris Rogers Reed Cook').split()


def sh(*a, **k):
    return subprocess.run(list(a), capture_output=True, text=True, **k)


def psql(sql, stdin=None, user='postgres'):
    r = sh('docker', 'exec', '-i', PG, 'psql', '-q', '-t', '-A', '-v', 'ON_ERROR_STOP=1', '-h', '127.0.0.1', '-p', str(PORT),
           '-U', user, '-d', DB, '-c', sql, input=stdin)
    if r.returncode: sys.exit(r.stderr)
    return r.stdout


def demarrer_pg():
    if sh('docker', 'inspect', PG).returncode:
        sh('docker', 'run', '-d', '--name', PG, '--network', 'host', '-e', 'POSTGRES_PASSWORD=taco-admin', '-e', f'PGPORT={PORT}',
           'mirror.gcr.io/library/postgres:16-alpine', check=True)
    sh('docker', 'start', PG)
    while sh('docker', 'exec', PG, 'pg_isready', '-q', '-h', '127.0.0.1', '-p', str(PORT)).returncode: time.sleep(1)
    time.sleep(1)


def instance_vierge():
    """Metabase VIERGE (assistant d'installation à l'écran) + alias HOTE -> 127.0.0.1"""
    sh('docker', 'rm', '-f', MB)
    sh('docker', 'run', '-d', '--name', MB, '--network', 'host', '-e', f'MB_JETTY_PORT={MB_PORT}', '-e', 'JAVA_OPTS=-Xmx1500m',
       IMAGE, check=True)
    for _ in range(150):
        try:
            if b'ok' in urllib.request.urlopen(f'http://localhost:{MB_PORT}/api/health', timeout=3).read(): break
        except Exception: pass
        time.sleep(2)
    else: sys.exit('Metabase vierge : délai dépassé')
    sh('docker', 'exec', '-u', '0', MB, 'sh', '-c', f'echo "127.0.0.1 {HOTE}" >> /etc/hosts', check=True)
    print(f'instance vierge prête sur :{MB_PORT}')


def repartir(total, plats, poids, rnd):
    """lignes (plat, quantité) dont la somme vaut EXACTEMENT total (centimes)"""
    lignes, reste = [], total
    while reste > 30000:
        p = rnd.choices(plats, poids)[0]; q = rnd.choices([1, 2, 3], [5, 3, 2])[0]
        if PRIX[p] * q <= reste: lignes.append((p, q)); reste -= PRIX[p] * q
    # fin exacte : rendu de monnaie (programmation dynamique) sur le reste, en rendant des lignes si besoin
    pr = sorted({PRIX[p] for p in plats})
    while True:
        prec = [None] * (reste + 1); prec[0] = 0
        for v in range(1, reste + 1):
            for c in pr:
                if c <= v and prec[v - c] is not None: prec[v] = c; break
        if prec[reste] is not None: break
        p, q = lignes.pop(); reste += PRIX[p] * q
    inv = {v: k for k, v in PRIX.items() if k in plats}
    v = reste
    while v: lignes.append((inv[prec[v]], 1)); v -= prec[v]
    return lignes


def generer():
    rnd = random.Random(GRAINE)
    clients = {}
    for _ in range(420):
        n = f'{rnd.choice(PRENOMS)} {rnd.choice(NOMS)}'
        clients.setdefault(n, '%08x-%04x-4%03x-%04x-%012x' % (rnd.getrandbits(32), rnd.getrandbits(16), rnd.getrandbits(12),
                                                                0x8000 | rnd.getrandbits(14), rnd.getrandbits(48)))
    noms = list(clients)
    # poids des plats (nombre de lignes) : prix moyen par ligne ≈ 8,57 sur l'année
    poids_annee = [17, 18, 18, 21, 17, 13]
    # janvier-février : les 10 000 premières lignes font l'empreinte de Metabase (carte de Price : moyenne 8,57)
    poids_debut = POIDS_DEBUT
    rangs = []
    for m in range(1, 13):
        jours = [dt.date(2024, m, d) for d in range(1, 32) if (dt.date(2024, m, 1) + dt.timedelta(d - 1)).month == m]
        if m < 12:
            lignes = repartir(MOIS[m - 1] - (sum(PRIX[p] * q for _, _, p, q in TETE) if m == 1 else 0), PLATS, poids_debut if m <= 2 else poids_annee, rnd)
        else:
            lignes = [l for p in PLATS for l in repartir(DEC[p], [p], [1], rnd)]
        rnd.shuffle(lignes)
        # poids des jours : pic début décembre (graphique par semaine de l'original), dernière semaine pleine
        pj = [1.0 + (0.6 if m == 12 and 1 <= j.day <= 14 else 0) + (0.15 if j.weekday() >= 4 else 0) for j in jours]
        par_jour = {j: [] for j in jours}
        for l in lignes: par_jour[rnd.choices(jours, pj)[0]].append(l)
        for j in jours:
            if m == 1 and j.day == 1:
                for cid, n, p, q in TETE: rangs.append((j, cid, n, p, q))
            ls = par_jour[j]; i = 0
            while i < len(ls):                     # commandes de 1 à 3 lignes par client
                n = rnd.choice(noms); k = rnd.choice([1, 1, 2, 3])
                for p, q in ls[i:i + k]: rangs.append((j, clients[n], n, p, q))
                i += k
    return rangs


def creer_table():
    rangs = generer()
    psql("DROP TABLE IF EXISTS public.taco_shop_orders")
    psql(f"DO $$ BEGIN IF EXISTS (SELECT FROM pg_roles WHERE rolname = '{UTILISATEUR}') THEN REVOKE ALL ON SCHEMA public FROM {UTILISATEUR}; DROP ROLE {UTILISATEUR}; END IF; END $$")
    psql(f"CREATE ROLE {UTILISATEUR} LOGIN PASSWORD '{MOT_DE_PASSE}'")
    psql("""CREATE TABLE public.taco_shop_orders (date date, customer_id uuid, customer text, item text,
            price numeric(10,2), quantity integer, total numeric(10,2))""")
    buf = io.StringIO()
    for j, cid, n, p, q in rangs: buf.write(f'{j}\t{cid}\t{n}\t{p}\t{PRIX[p] / 100:.2f}\t{q}\t{PRIX[p] * q / 100:.2f}\n')
    psql("COPY public.taco_shop_orders FROM STDIN", stdin=buf.getvalue())
    psql(f"GRANT USAGE ON SCHEMA public TO {UTILISATEUR}; GRANT SELECT ON public.taco_shop_orders TO {UTILISATEUR}")
    print(len(rangs), 'lignes')


def controler():
    print(psql("SELECT round(avg(price),2), min(price), max(price), count(distinct item), count(*) FROM taco_shop_orders"))
    print('empreinte', psql("SELECT round(avg(price),3) FROM (SELECT price FROM taco_shop_orders LIMIT 10000) x"))
    print(psql("SELECT to_char(date,'MM'), sum(total) FROM taco_shop_orders GROUP BY 1 ORDER BY 1"))
    print(psql("SELECT item, sum(total) FROM taco_shop_orders WHERE date >= '2024-12-01' GROUP BY 1 ORDER BY 1"))
    print(psql("SELECT min(s), max(s) FROM (SELECT date_trunc('week', date + 1) w, sum(total) s FROM taco_shop_orders GROUP BY 1) x"))
    print(psql("SELECT customer, item, price, quantity, total FROM taco_shop_orders LIMIT 4", user=UTILISATEUR))


if __name__ == '__main__':
    demarrer_pg()
    if '--reset' in sys.argv:
        instance_vierge(); sys.exit()
    creer_table(); controler()
