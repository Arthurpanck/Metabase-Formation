#!/usr/bin/env python3
"""Données de « Importer un fichier Excel ou CSV dans Metabase : préparer ses données » (création, Débutant 06).

État de départ filmé (compte NON administrateur « Camille Durand », groupe « Importeurs CSV ») :
  - conteneur PostgreSQL `csvpg` (port 5433, base `entrepot`), base Metabase « Entrepôt » = base de stockage des imports
    (schéma public), imports ACTIVÉS par l'administrateur (hors champ) ;
  - collection « Données importées » (vide), où le groupe peut écrire ; collection « Examples » mise à la corbeille ;
  - nombres affichés à la française (« 1 234,56 ») : c'est aussi le format que l'import attend (TESTS_FORMATS.md, règle 4) ;
  - fichiers de la démo dans donnees/ (générés ici, déterministes) :
      Ventes-2024.xlsx            classeur « tel qu'on le reçoit » (titre, ligne vide, total, dates jj/mm/aaaa, montants « 1 234,56 € »,
                                  remise en %, « N/A ») : ouvert et corrigé dans LibreOffice (tableur/prise.py) ;
      brut/Ventes-2024.csv        son export CSV tel quel (« valeurs telles qu'affichées », comme Excel) : importé, mais inutilisable ;
      Ventes-2024.csv             l'export après corrections (identique à ce que produit la prise LibreOffice) ;
      brut/Ventes-2025-01.csv     lignes de janvier 2025, dates jj/mm/aaaa : ajout refusé ;
      Ventes-2025-01.csv          les mêmes, préparées : ajout accepté.

  python3 preparer_donnees.py            # tout créer -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : modèles et tables importés supprimés
Nécessite ../../outils/metabase/session.txt.
"""
import csv, datetime, json, os, random, subprocess, sys, time, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
PG, PORT, PGDB = 'csvpg', 5433, 'entrepot'
COLLECTION, GROUPE, BASE = 'Données importées', 'Importeurs CSV', 'Entrepôt'
D = os.path.join(HERE, 'donnees')


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


def psql(sql):
    return subprocess.run(['docker', 'exec', PG, 'psql', '-U', 'postgres', '-p', str(PORT), '-d', PGDB, '-tAc', sql],
                          capture_output=True, text=True, check=True).stdout


# ---------------------------------------------------------------- données
CLIENTS = ['Léa Martin', 'Hugo Bernard', 'Chloé Petit', 'Lucas Robert', 'Emma Richard', 'Louis Durand', 'Manon Moreau', 'Jules Simon',
           'Camille Laurent', 'Nathan Michel', 'Inès Lefèvre', 'Théo Garcia', 'Sarah David', 'Adam Bertrand', 'Zoé Roux']
VILLES = ['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Nantes', 'Bordeaux', 'Lille', 'Rennes', 'Strasbourg', 'Montpellier']
CATEG = {'Luminaires': (35, 420), 'Mobilier': (120, 1850), 'Textile': (18, 160), 'Décoration': (12, 240)}
REMISES = [0, 0, 0, 0.05, 0.05, 0.10, 0.15]


def ventes(annee, mois, n, graine, debut=1):
    rnd = random.Random(graine)
    out = []
    for i in range(n):
        if mois:
            d = datetime.date(annee, mois, 1 + rnd.randrange(31 if mois == 1 else 28))
        else:   # saisonnalité : plus de ventes en fin d'année
            m = rnd.choices(range(1, 13), weights=[6, 5, 6, 6, 7, 6, 5, 4, 7, 8, 10, 13])[0]
            d = datetime.date(annee, m, 1 + rnd.randrange(28))
        cat = rnd.choices(list(CATEG), weights=[4, 2, 3, 4])[0]
        lo, hi = CATEG[cat]
        montant = round(rnd.uniform(lo, hi), 2)
        if i == 7 and not mois: montant = 1234.56          # montant de l'exemple cité (« 1 234,56 € »)
        rem = None if rnd.random() < 0.06 else rnd.choice(REMISES)   # None -> « N/A » dans le classeur reçu
        out.append(dict(num=f'CMD-{annee % 100:02d}{debut + i:04d}', date=d, client=rnd.choice(CLIENTS), ville=rnd.choice(VILLES),
                        cat=cat, montant=montant, remise=rem))
    out.sort(key=lambda r: (r['date'], r['num']))
    for k, r in enumerate(out):   # numéros dans l'ordre des dates
        r['num'] = f'CMD-{annee % 100:02d}{debut + k:04d}'
    return out


EN_TETES_BRUT = ['N° commande', 'Date', 'Client', 'Ville', 'Catégorie', 'Montant', 'Remise']
EN_TETES = ['N° commande', 'Date', 'Client', 'Ville', 'Catégorie', 'Montant (€)', 'Remise']
NB = ' '


def fr(x, dec=2):
    return f'{x:.{dec}f}'.replace('.', ',')


def euros_affiches(x):   # tel qu'affiché par le format « # ##0,00 € » (LibreOffice / Excel en français : espace insécable)
    e, c = f'{x:.2f}'.split('.')
    g = ''
    while len(e) > 3: g = NB + e[-3:] + g; e = e[:-3]
    return f'{e}{g},{c}{NB}€'


def ecrire_classeur(lignes, chemin):
    import openpyxl
    from openpyxl.styles import Font
    wb = openpyxl.Workbook(); ws = wb.active; ws.title = 'Ventes'
    for st in wb._named_styles:
        if st.name == 'Normal': st.font = Font(name='Carlito', size=12)
    ws.append(['Ventes 2024 – export de la boutique en ligne']); ws['A1'].font = Font(name='Carlito', bold=True, size=14)
    ws.append([])
    ws.append(EN_TETES_BRUT)
    for c in ws[3]: c.font = Font(name='Carlito', bold=True, size=12)
    for r in lignes:
        ws.append([r['num'], r['date'], r['client'], r['ville'], r['cat'], r['montant'], 'N/A' if r['remise'] is None else r['remise']])
    n = ws.max_row
    ws.append(['Total', None, None, None, None, f'=SUM(F4:F{n})', None])
    ws.cell(n + 1, 1).font = Font(name='Carlito', bold=True, size=12); ws.cell(n + 1, 6).font = Font(name='Carlito', bold=True, size=12)
    for row in ws.iter_rows(min_row=4, max_row=n + 1):
        row[1].number_format = 'DD/MM/YYYY'; row[5].number_format = '#,##0.00\\ "€"'; row[6].number_format = '0%'
    for col, w in zip('ABCDEFG', [15, 12, 18, 14, 13, 18, 10]): ws.column_dimensions[col].width = w
    wb.save(chemin)


def ecrire_csv(chemin, lignes, brut, en_tetes=EN_TETES, titre=True, total=True):
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    with open(chemin, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, delimiter=';')
        if brut and titre: w.writerow(['Ventes 2024 – export de la boutique en ligne', '', '', '', '', '', '']); w.writerow([''] * 7)
        w.writerow(EN_TETES_BRUT if brut else en_tetes)
        for r in lignes:
            if brut:
                w.writerow([r['num'], r['date'].strftime('%d/%m/%Y'), r['client'], r['ville'], r['cat'], euros_affiches(r['montant']),
                            'N/A' if r['remise'] is None else f"{round(r['remise'] * 100)}{NB}%"])
            else:
                w.writerow([r['num'], r['date'].isoformat(), r['client'], r['ville'], r['cat'], fr(r['montant']),
                            '' if r['remise'] is None else fr(r['remise'])])
        if brut and total:
            w.writerow(['Total', '', '', '', '', euros_affiches(sum(r['montant'] for r in lignes)), ''])


def fichiers():
    v24 = ventes(2024, None, 240, 2024)
    v25 = ventes(2025, 1, 26, 2025)
    os.makedirs(os.path.join(D, 'brut'), exist_ok=True)
    ecrire_classeur(v24, os.path.join(D, 'Ventes-2024.xlsx'))
    ecrire_csv(os.path.join(D, 'brut', 'Ventes-2024.csv'), v24, True)
    ecrire_csv(os.path.join(D, 'Ventes-2024.csv'), v24, False)
    # janvier 2025 : export d'un collègue (dates jj/mm/aaaa, mais montants déjà propres) -> ajout refusé ; puis préparé
    with open(os.path.join(D, 'brut', 'Ventes-2025-01.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, delimiter=';'); w.writerow(EN_TETES)
        for r in v25: w.writerow([r['num'], r['date'].strftime('%d/%m/%Y'), r['client'], r['ville'], r['cat'], fr(r['montant']), '' if r['remise'] is None else fr(r['remise'])])
    ecrire_csv(os.path.join(D, 'Ventes-2025-01.csv'), v25, False)


# ---------------------------------------------------------------- Metabase
def autorisations(ids):
    g = api('GET', '/permissions/graph'); db = str(ids['db'])
    g['groups'].setdefault(str(ids['all_users']), {})[db] = {"view-data": "unrestricted", "create-queries": "no"}
    g['groups'].setdefault(str(ids['groupe']), {})[db] = {"view-data": "unrestricted", "create-queries": "query-builder-and-native"}
    api('PUT', '/permissions/graph', {"groups": {k: v for k, v in g['groups'].items() if k in (str(ids['all_users']), str(ids['groupe']))},
                                      "revision": g['revision']})
    c = api('GET', '/collection/graph')
    c['groups'].setdefault(str(ids['groupe']), {})[str(ids['collection'])] = 'write'
    api('PUT', '/collection/graph', {"groups": {str(ids['groupe']): c['groups'][str(ids['groupe'])]}, "revision": c['revision']})


def reset(ids):
    for c in api('GET', f"/collection/{ids['collection']}/items")['data']:
        if c['model'] in ('dataset', 'card', 'metric'): api('DELETE', f"/card/{c['id']}")
    for c in api('GET', '/collection/trash/items')['data'] if False else []: pass
    for t in psql("select tablename from pg_tables where schemaname='public' and tablename not in ('produits')").split():
        psql(f'drop table "{t}" cascade')
    api('POST', f"/database/{ids['db']}/sync_schema")
    api('PUT', '/setting/uploads-settings', {"value": {"db_id": ids['db'], "schema_name": "public", "table_prefix": None}})
    api('PUT', '/setting/custom-formatting', {"value": {"type/Temporal": {"date_style": "D MMMM, YYYY", "date_abbreviate": False},
                                                       "type/Number": {"number_separators": ", "}}})
    autorisations(ids)
    time.sleep(3)
    api('POST', '/search/force-reindex', {})


if __name__ == '__main__':
    if '--fichiers' in sys.argv:
        fichiers(); print('fichiers ok'); sys.exit()
    if '--reset' in sys.argv:
        ids = json.load(open(ids_path)); reset(ids); print('reset ok'); sys.exit()
    fichiers()
    if subprocess.run(['docker', 'inspect', PG], capture_output=True).returncode:
        subprocess.run(['docker', 'run', '-d', '--name', PG, '--network', 'host', '-e', 'POSTGRES_PASSWORD=csv', '-e', f'POSTGRES_DB={PGDB}',
                        '-e', f'PGPORT={PORT}', 'mirror.gcr.io/library/postgres:16-alpine'], check=True)
    subprocess.run(['docker', 'start', PG], capture_output=True)
    while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)
    psql("create table if not exists produits(id int primary key, nom text, categorie text, prix numeric);"
         "insert into produits values (1,'Lampe de bureau','Luminaires',49.9),(2,'Plaid','Textile',39) on conflict do nothing;")
    db = next((d for d in api('GET', '/database')['data'] if d['name'] in (BASE, 'PostgreSQL')), None)
    if not db:
        db = api('POST', '/database', {"engine": "postgres", "name": BASE, "details": {"host": "localhost", "port": PORT, "dbname": PGDB,
                 "user": "postgres", "password": "csv", "ssl": False}, "is_full_sync": True})
    elif db['name'] != BASE:
        api('PUT', f"/database/{db['id']}", {"name": BASE})
    for c in api('GET', '/collection'):   # collections des tests et « Examples » : à la corbeille
        if c.get('personal_owner_id') or c.get('id') == 'root' or not isinstance(c.get('id'), int): continue
        if c['name'] != COLLECTION and not c.get('archived') and c.get('location') == '/':
            api('PUT', f"/collection/{c['id']}", {"archived": True})
    col = next((c for c in api('GET', '/collection') if c.get('name') == COLLECTION and not c.get('archived')), None)
    if not col: col = api('POST', '/collection', {"name": COLLECTION, "parent_id": None})
    grp = next((g for g in api('GET', '/permissions/group') if g['name'] == GROUPE), None)
    if not grp: grp = api('POST', '/permissions/group', {"name": GROUPE})
    all_users = next(g for g in api('GET', '/permissions/group') if g['name'] == 'All Users')
    ids = {"db": db['id'], "collection": col['id'], "groupe": grp['id'], "all_users": all_users['id']}
    json.dump(ids, open(ids_path, 'w'))
    reset(ids)
    print('ok', ids)
