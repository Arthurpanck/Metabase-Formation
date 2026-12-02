#!/usr/bin/env python3
"""Données de la refonte R5 « Les documents Metabase » (copie adaptée de projets/new-in-metabase-57-metabase-documents) :

Partie 1 de la vidéo : le document d'exemple « Comportement d'achat des clients : rapport du T4 » (repris de 075) ; parties
2 à 4 : un document « Point ventes du trimestre » créé en direct par la prise (supprimé par --reset). On recrée :
  - un entrepôt PostgreSQL frère (`achatspg`, port 5433) « Boutique en ligne », base des imports CSV ;
  - la collection « Comportement client » et l'import de « Données de comportement d'achat.csv » (1 000 achats, agrégats
    de l'original : generer_achats.py) -> table + modèle ;
  - trois questions de la collection (pour les « éléments récents » du menu « Graphique ») ;
  - l'utilisateur « Mathieu Durand » (mentionné dans le commentaire) ;
  - le document « Comportement d'achat des clients : rapport du T4 », créé par le compte de la prise (auteur affiché).

  python3 preparer_donnees.py              # entrepôt + import + questions + utilisateurs -> ids.json (une fois)
  python3 preparer_donnees.py --reset      # avant CHAQUE prise : supprime documents, cartes de document, commentaires
  python3 preparer_donnees.py --document   # APRÈS nouvel_utilisateur.py : crée le document au nom du compte neuf
                                           #   (+ éléments récents de ce compte)
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, subprocess, sys, time, urllib.request, uuid
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
cfg = json.load(open(os.path.join(HERE, 'config.json')))
ids_path = os.path.join(HERE, 'ids.json')
PG, PORT = 'achatspg', 5433
BASE_NOM, COLLECTION, CSV_NOM = 'Boutique en ligne', 'Comportement client', "Données de comportement d'achat.csv"
TITRE = "Comportement d'achat des clients : rapport du T4"
SITE = 'https://metabase.exemple.fr'
VIOLET, BLEU, ORANGE, VERT = '#A989C5', '#509EE3', '#F2A86F', '#88BF4D'


def api(m, p, b=None, raw=None, ctype='application/json', session=None):
    data = raw if raw is not None else (json.dumps(b).encode() if b is not None else None)
    r = urllib.request.Request(base + '/api' + p, method=m, data=data,
                               headers={'X-Metabase-Session': session or sid, 'Content-Type': ctype})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


def items(r): return r['data'] if isinstance(r, dict) and 'data' in r else (r['items'] if isinstance(r, dict) else r)


# ------------------------------------------------------------------------------------------------ remise à zéro
if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    api('PUT', '/setting/site-url', {"value": SITE})   # lien public affiché : adresse neutre (pas d'URL réelle à l'écran)
    # auteur des questions de la collection (« Dernière modification par ») : un nom de collègue, pas « Metabot Demo »
    for u in items(api('GET', '/user')):
        if u['email'] == cfg['user'] and u.get('first_name') != 'Sophie':
            api('PUT', f"/user/{u['id']}", {"first_name": "Sophie", "last_name": "Martin"})
    for d in items(api('GET', '/document')):
        try: api('PUT', f"/document/{d['id']}", {"archived": True})
        except Exception as e: print('archive', d['id'], e)
        try: api('DELETE', f"/document/{d['id']}")
        except Exception as e: print('suppression', d['id'], e)
    for c in api('GET', '/card?f=all'):
        if c.get('document_id') or (c['collection_id'] == ids['collection'] and c['id'] not in ids['gardees'] + [ids['modele']] and c.get('type') != 'model'):
            try: api('DELETE', f"/card/{c['id']}")
            except Exception as e: print('carte', c['id'], e)
    # comptes des prises précédentes désactivés (sinon « Camille Laurent » ×N dans la liste des mentions)
    for u in items(api('GET', '/user')):
        pre = cfg.get('utilisateur', {}).get('email_prefixe', 'metabot')
        if (u['email'].startswith('metabot') or u['email'].startswith(pre)) and u['email'].endswith('@example.com'):
            try: api('DELETE', f"/user/{u['id']}")
            except Exception as e: print('utilisateur', u['id'], e)
    print('reset ok'); sys.exit()

# ------------------------------------------------------------------------------------------------ document (compte neuf)
if '--document' in sys.argv:
    ids = json.load(open(ids_path))
    email = open(os.path.join(HERE, 'fresh_user.txt')).read().strip()
    r = urllib.request.Request(base + '/api/session', method='POST', headers={'Content-Type': 'application/json'},
                               data=json.dumps({"username": email, "password": cfg['password']}).encode())
    with urllib.request.urlopen(r) as x: usid = json.loads(x.read())['id']
    T, F, NT = ids['table'], ids['champs'], ids['noms_techniques']
    f = lambda n: ["field", F[n], None]

    def q(agg, brk, order=None):
        qq = {"source-table": T, "aggregation": [agg]}
        if brk: qq["breakout"] = brk
        if order: qq["order-by"] = order
        return {"database": ids['db'], "type": "query", "query": qq}

    moy = ["avg", f("Montant d'achat")]
    cartes = {
        -1: {"name": "Répartition des clients par tranche d'âge", "display": "bar",
             "dataset_query": q(["count"], [f("Tranche d'âge")]),
             "visualization_settings": {"graph.dimensions": [NT["Tranche d'âge"]], "graph.metrics": ["count"],
                                        "graph.show_values": True, "series_settings": {"count": {"color": VIOLET}},
                                        "graph.x_axis.title_text": "", "graph.y_axis.title_text": ""}},
        -2: {"name": "Achats par État", "display": "map",
             "dataset_query": q(["sum", f("Montant d'achat")], [f("État")]),
             "visualization_settings": {"map.type": "region", "map.region": "us_states", "map.dimension": NT["État"],
                                        "map.metric": "sum",
                                        "map.colors": ["#DCEBF9", "#B3D4F2", "#7FB6E9", "#4A92DB", "#1F65B5"]}},
        -3: {"name": "Popularité des catégories", "display": "row",
             "dataset_query": q(["count"], [f("Catégorie")], [["desc", ["aggregation", 0]]]),
             "visualization_settings": {"graph.dimensions": [NT["Catégorie"]], "graph.metrics": ["count"],
                                        "graph.show_values": True, "series_settings": {"count": {"color": BLEU}},
                                        "graph.x_axis.title_text": "", "graph.y_axis.title_text": ""}},
        -4: {"name": "Dépense moyenne par saison", "display": "bar",
             "dataset_query": q(moy, [f("Saison")]),
             "visualization_settings": {"graph.dimensions": [NT["Saison"]], "graph.metrics": ["avg"],
                                        "graph.show_values": True, "series_settings": {"avg": {"color": VIOLET}},
                                        "graph.x_axis.title_text": "", "graph.y_axis.title_text": ""}},
        -5: {"name": "Montant moyen par catégorie : abonnés et non-abonnés", "display": "bar",
             "dataset_query": q(moy, [f("Catégorie"), f("Abonné")]),
             "visualization_settings": {"graph.dimensions": [NT["Catégorie"], NT["Abonné"]], "graph.metrics": ["avg"],
                                        "stackable.stack_type": "stacked", "graph.show_values": True,
                                        "graph.show_stack_values": "total",
                                        "series_settings": {"Non": {"color": ORANGE}, "Oui": {"color": VERT}},
                                        "graph.x_axis.title_text": "", "graph.y_axis.title_text": ""}},
    }
    for c in cartes.values(): c["description"] = None

    def para(*morceaux, **attrs):
        cont = []
        for m in morceaux:
            if m == '\n': cont.append({"type": "hardBreak"}); continue
            if isinstance(m, tuple):
                txt, marques = m; cont.append({"type": "text", "text": txt, "marks": [{"type": k} for k in marques]})
            else: cont.append({"type": "text", "text": m})
        n = {"type": "paragraph", "attrs": {"_id": str(uuid.uuid4())}}
        if cont: n["content"] = cont
        return n

    def titre(t): return {"type": "heading", "attrs": {"level": 1, "_id": str(uuid.uuid4())}, "content": [{"type": "text", "text": t}]}

    def carte(n, h=380): return {"type": "resizeNode", "attrs": {"height": h, "minHeight": 280},
                                 "content": [{"type": "cardEmbed", "attrs": {"id": n, "name": None, "stored_result_id": None, "sort": None, "chart_href": None,
                                                                        "child_target_id": None, "host_data": None, "_id": str(uuid.uuid4())}}]}

    def puce(gras, suite): return {"type": "listItem", "content": [para((gras, ["bold"]), suite)]}

    TX = json.load(open(os.path.join(HERE, 'document_fr.json')))
    contenu = [
        para((TX['chapeau'], ["italic"])),
        para(TX['intro1'], '\n', TX['intro2a'], (TX['intro2_gras'], ["bold"]), TX['intro2b']),
        para(TX['objectif']),
        {"type": "blockquote", "attrs": {"_id": str(uuid.uuid4())}, "content": [para((TX['question'], ["bold", "italic"]))]},
        titre(TX['h_clients']),
        para(TX['age_texte']),
        carte(-1, 400),
        para(TX['age_commentaire']),
        carte(-2, 400),
        para(TX['lieu_a'], (TX['lieu_gras'], ["bold"]), TX['lieu_b'], '\n', TX['lieu_c']),
        titre(TX['h_achats']),
        carte(-3, 400),
        para(*[(m, ["bold"]) if i % 2 else m for i, m in enumerate(TX['categories'])]),
        carte(-4, 400),
        para(TX['saisons']),
        {"type": "bulletList", "attrs": {"_id": str(uuid.uuid4())}, "content": [puce(g, s) for g, s in TX['puces']]},
        para(TX['saisons_fin']),
        titre(TX['h_depenses']),
        carte(-5, 420),
        para(),
    ]
    d = api('POST', '/document', {"name": TITRE, "collection_id": ids['collection'],
                                  "document": {"type": "doc", "content": contenu}, "cards": {str(k): v for k, v in cartes.items()}},
            session=usid)
    # éléments récents du compte neuf (liste du menu « Graphique » et de « Remplacer »)
    for m, i in [("card", ids["modele"])] + [("card", c) for c in ids['gardees']]:
        try: api('POST', '/activity/recents', {"model": m, "model_id": i, "context": "selection"}, session=usid)
        except Exception as e: print('récent', m, i, e)
    ids['document'] = d['id']; json.dump(ids, open(ids_path, 'w'), indent=1)
    print('document', d['id'], f"{base}/document/{d['id']}"); sys.exit()

# ------------------------------------------------------------------------------------------------ mise en place (une fois)
# nombres et devises au format français (« 1 000 », « 96,34 € »)
# (import CSV d'abord au format « 1,234.56 » : avec la virgule décimale, « 37.50 » serait lu comme du texte)
api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ".,"}}})
FORMAT_FR = {"value": {"type/Number": {"number_separators": ", "},
                                                    "type/Currency": {"currency": "EUR", "currency_style": "symbol"}}}
if subprocess.run(['docker', 'inspect', PG], capture_output=True).returncode:
    subprocess.run(['docker', 'run', '-d', '--name', PG, '--network', 'host', '-e', 'POSTGRES_PASSWORD=achats', '-e',
                    'POSTGRES_DB=achats', '-e', f'PGPORT={PORT}', 'mirror.gcr.io/library/postgres:16-alpine'], check=True)
subprocess.run(['docker', 'start', PG], capture_output=True)
while subprocess.run(['docker', 'exec', PG, 'pg_isready', '-q', '-p', str(PORT)]).returncode: time.sleep(1)

db = next((d for d in items(api('GET', '/database')) if d['name'] == BASE_NOM), None)
if not db:
    db = api('POST', '/database', {"engine": "postgres", "name": BASE_NOM, "details": {"host": "localhost", "port": PORT,
             "dbname": "achats", "user": "postgres", "password": "achats", "ssl": False}, "is_full_sync": True})
api('PUT', '/setting/uploads-settings', {"value": {"db_id": db['id'], "schema_name": "public", "table_prefix": None}})
col = next((c for c in api('GET', '/collection') if c.get('name') == COLLECTION and not c.get('archived')), None)
if not col:
    col = api('POST', '/collection', {"name": COLLECTION, "parent_id": None})

csv_path = os.path.join(HERE, '../../travail/documents-metabase-debutant/achats.csv')
subprocess.run([sys.executable, os.path.join(HERE, 'generer_achats.py'), csv_path], check=True)
modele = next((c for c in items(api('GET', f"/collection/{col['id']}/items")) if c['model'] == 'dataset'), None)
if not modele:
    b = uuid.uuid4().hex
    corps = (f"--{b}\r\nContent-Disposition: form-data; name=\"collection_id\"\r\n\r\n{col['id']}\r\n"
             f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{CSV_NOM}\"\r\nContent-Type: text/csv\r\n\r\n"
             ).encode() + open(csv_path, 'rb').read() + f"\r\n--{b}--\r\n".encode()
    print('import :', api('POST', '/upload/csv', raw=corps, ctype=f'multipart/form-data; boundary={b}'))
    modele = next(c for c in items(api('GET', f"/collection/{col['id']}/items")) if c['model'] == 'dataset')
api('PUT', '/setting/custom-formatting', FORMAT_FR)
carte_modele = api('GET', f"/card/{modele['id']}")
table = carte_modele['table_id']
NOMS = ["ID client", "Âge", "Tranche d'âge", "Catégorie", "Montant d'achat", "État", "Saison", "Abonné", "Moyen de paiement"]
par_minuscule = {n.lower(): n for n in NOMS}
champs, noms_tech = {}, {}
for fl in api('GET', f"/table/{table}/query_metadata")['fields']:
    n = par_minuscule.get(fl['display_name'].lower())
    if n:
        champs[n] = fl['id']
        noms_tech[n] = fl['name']
        if fl['display_name'] != n: api('PUT', f"/field/{fl['id']}", {"display_name": n})
# mêmes noms dans les métadonnées du modèle
meta = carte_modele['result_metadata']
for m in meta:
    m['display_name'] = par_minuscule.get(m['display_name'].lower(), m['display_name'])
api('PUT', f"/card/{modele['id']}", {"result_metadata": meta, "name": "Données de comportement d'achat"})
print('champs', champs)
api('PUT', f"/field/{champs['Montant d\'achat']}", {"semantic_type": "type/Currency", "settings": {"currency": "EUR"}})
api('PUT', f"/field/{champs['État']}", {"semantic_type": "type/State"})
api('PUT', f"/table/{table}", {"display_name": "Données de comportement d'achat"})

# questions de la collection (éléments récents)
gardees = []
for nom, disp, qq in [
        ("Panier moyen par moyen de paiement et saison", "table",
         {"aggregation": [["avg", ["field", champs["Montant d'achat"], None]]],
          "breakout": [["field", champs["Moyen de paiement"], None], ["field", champs["Saison"], None]]}),
        ("Clients abonnés", "table", {"filter": ["=", ["field", champs["Abonné"], None], "Oui"]}),
        ("Achats par catégorie", "bar", {"aggregation": [["count"]], "breakout": [["field", champs["Catégorie"], None]]})]:
    ex = next((c for c in items(api('GET', f"/collection/{col['id']}/items")) if c['name'] == nom), None)
    if not ex:
        ex = api('POST', '/card', {"name": nom, "display": disp, "collection_id": col['id'], "visualization_settings": {},
                                   "dataset_query": {"database": db['id'], "type": "query", "query": dict({"source-table": table}, **qq)}})
    gardees.append(ex['id'])

# contenu d'exemple en anglais (« Examples ») archivé : il apparaîtrait dans la liste des mentions
for c in api('GET', '/collection'):
    if c.get('name') == 'Examples' and not c.get('archived') and isinstance(c.get('id'), int):
        api('PUT', f"/collection/{c['id']}", {"archived": True})
# utilisateur mentionné
if not any(u['email'] == 'mathieu.durand@exemple.fr' for u in items(api('GET', '/user'))):
    api('POST', '/user', {"first_name": "Mathieu", "last_name": "Durand", "email": "mathieu.durand@exemple.fr",
                          "password": cfg['password']})
api('POST', '/search/force-reindex', {})
json.dump({"db": db['id'], "collection": col['id'], "modele": modele['id'], "table": table, "champs": champs, "noms_techniques": noms_tech,
           "gardees": gardees}, open(ids_path, 'w'), indent=1)
print('ok', open(ids_path).read())
