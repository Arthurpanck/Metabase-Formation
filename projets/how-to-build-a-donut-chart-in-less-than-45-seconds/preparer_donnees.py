#!/usr/bin/env python3
"""Données propres à « How to build a donut chart in less than 45 seconds » (010).

L'original part d'une table « Orders » d'un jeu de données de type « Superstore » (ventes par région) qui n'existe pas
dans la base d'exemple. On la recrée en MODÈLE SQL à données littérales, colonnes traduites, avec exactement les totaux
de l'original par région (Ouest 725 457,82 ; Est 678 781,24 ; Centre 501 239,89 ; Sud 391 721,91 ; total 2 297 200,86).

  python3 preparer_donnees.py            # création (une fois, sur un Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset    # avant chaque prise : supprime les questions créées par la prise précédente
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')
NOM_MODELE = "Commandes"


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:400]}')


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for c in api('GET', '/card'):   # tout ce qui n'existait pas à la création (questions enregistrées par une prise)
        if c['id'] != ids['modele'] and c['id'] not in ids['existants']:
            api('DELETE', f"/card/{c['id']}")
    assert api('GET', f"/card/{ids['modele']}")['type'] == 'model'
    print('reset ok'); sys.exit()

# --- création rejouable
if os.path.exists(ids_path):
    old = json.load(open(ids_path))
    try:
        api('DELETE', f"/card/{old['modele']}")
    except SystemExit:
        pass

# --- format français des nombres pour toute l'instance : « 2 297 200,86 »
api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "}}})

COLS = ["ID de ligne", "ID de commande", "Date de commande", "Date d'expédition", "Mode d'expédition", "ID client",
        "Nom du client", "Segment", "Pays", "Ville", "État", "Code postal", "Région", "ID produit", "Catégorie",
        "Sous-catégorie", "Nom du produit", "Ventes", "Quantité", "Remise", "Bénéfice"]
# 2 lignes par région ; Ventes : sommes exactes de l'original
ROWS = [
    [1, "CA-2026-152156", "2026-11-08", "2026-11-11", "Deuxième classe", "CG-12520", "Claire Gauthier", "Grand public", "États-Unis", "Los Angeles", "Californie", "90036", "Ouest", "FUR-BO-10001798", "Mobilier", "Bibliothèques", "Bibliothèque Bush Somerset", 400000.00, 2, 0.0, 41.91],
    [2, "CA-2026-138688", "2026-06-12", "2026-06-16", "Deuxième classe", "DV-13045", "Darrin Van", "Entreprise", "États-Unis", "Seattle", "Washington", "98103", "Ouest", "OFF-LA-10000240", "Fournitures", "Étiquettes", "Étiquettes autocollantes", 325457.82, 2, 0.0, 6.87],
    [3, "US-2025-108966", "2025-10-11", "2025-10-18", "Classe standard", "SO-20335", "Sean O'Donnell", "Grand public", "États-Unis", "New York", "New York", "10024", "Est", "FUR-TA-10000577", "Mobilier", "Tables", "Table de conférence Bretford", 350000.00, 5, 0.45, -383.03],
    [4, "CA-2025-115812", "2025-06-09", "2025-06-14", "Classe standard", "BH-11710", "Brosina Hoffman", "Grand public", "États-Unis", "Philadelphie", "Pennsylvanie", "19140", "Est", "OFF-ST-10000760", "Fournitures", "Rangement", "Classeur Eldon", 328781.24, 7, 0.0, 14.17],
    [5, "CA-2027-114412", "2027-04-15", "2027-04-20", "Classe standard", "AA-10480", "Andrew Allen", "Grand public", "États-Unis", "Chicago", "Illinois", "60610", "Centre", "TEC-PH-10002033", "Technologie", "Téléphones", "Téléphone Mitel", 250000.00, 6, 0.2, 90.72],
    [6, "CA-2026-161389", "2026-12-05", "2026-12-10", "Classe standard", "IM-15070", "Irene Maddox", "Grand public", "États-Unis", "Dallas", "Texas", "75220", "Centre", "OFF-BI-10003656", "Fournitures", "Reliures", "Reliures Fellowes", 251239.89, 3, 0.2, 132.59],
    [7, "CA-2025-117415", "2025-12-27", "2025-12-31", "Classe standard", "SN-20710", "Steve Nguyen", "Entreprise", "États-Unis", "Miami", "Floride", "33178", "Sud", "TEC-AC-10002167", "Technologie", "Accessoires", "Clavier Logitech", 200000.00, 3, 0.2, 5.47],
    [8, "CA-2027-120999", "2027-09-10", "2027-09-15", "Première classe", "LC-16930", "Linda Cazamias", "Entreprise", "États-Unis", "Atlanta", "Géorgie", "30318", "Sud", "OFF-AP-10002892", "Fournitures", "Électroménager", "Ventilateur Holmes", 191721.91, 4, 0.0, 22.73],
]


def v(x):
    return "'" + x.replace("'", "''") + "'" if isinstance(x, str) else repr(x)


sql = " UNION ALL ".join("SELECT " + ", ".join(f'{v(x)} AS "{c}"' for x, c in zip(r, COLS)) for r in ROWS)
m = api('POST', '/card', {"name": NOM_MODELE, "type": "model", "display": "table", "visualization_settings": {},
                          "description": "Commandes du magasin (jeu de données d'exemple)",
                          "dataset_query": {"database": 1, "type": "native", "native": {"query": sql}},
                          "collection_id": None})
# exécution une fois (métadonnées de résultat) puis vérification des totaux
api('POST', f"/card/{m['id']}/query", {})
chk = api('POST', '/dataset', {"database": 1, "type": "native", "native": {"query":
      f'SELECT "Région", SUM("Ventes") FROM ({sql}) GROUP BY 1 ORDER BY 2 DESC'}})
print(chk['data']['rows'])
api('POST', '/search/force-reindex', {})
json.dump({"modele": m['id'], "existants": [c['id'] for c in api('GET', '/card') if c['id'] != m['id']]}, open(ids_path, 'w'))
print('ok', open(ids_path).read())
