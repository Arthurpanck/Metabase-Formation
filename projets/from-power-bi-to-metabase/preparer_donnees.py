#!/usr/bin/env python3
"""Données propres à la vidéo 040 « From Power BI to Metabase » : la collection « Collection de l'entreprise » (dans
« Nos analyses ») et ses 7 questions déjà enregistrées dans l'original (indicateurs ACCOUNTS / INVOICES / ANALYTIC_EVENTS
de la base d'exemple : 25 745 / 464 / 14 718 / 2 031, comme l'original).
  python3 preparer_donnees.py            # création (une fois) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : supprime ce que la prise précédente a créé
                                         # (tableaux de bord, questions hors de la liste) dans la collection
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE / MB_BASE).
"""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t


ids_path = os.path.join(HERE, 'ids.json')
# base d'exemple 0.65.6.1 (vérifier avec GET /api/database/1/metadata si la version change)
ACCOUNTS, EVENTS, INVOICES = 6, 7, 8
SEATS, ACTIVE, ACC_CREATED, COUNTRY = 33, 42, 31, 56
EV_TS = 35
PAYMENT, INV_ACCOUNT = 64, 66
F = lambda i, o=None: ["field", i, o]


def question(nom, display, query, vs=None, desc=None):
    return {"name": nom, "display": display, "description": desc, "visualization_settings": vs or {},
            "dataset_query": {"database": 1, "type": "query", "query": query}}


QUESTIONS = [
    # regroupement sur ACTIVE (une seule ligne, chiffre inchangé) : un pays sans compte actif (CA) donne l'état vide
    # « aucun résultat » comme l'original, au lieu de « null » / « 0 » (NOTES_C)
    question("Sièges actifs", "scalar", {"source-table": ACCOUNTS, "aggregation": [["sum", F(SEATS)]],
                                          "filter": ["=", F(ACTIVE), True], "breakout": [F(ACTIVE)]}, {"scalar.field": "sum"}),
    question("Abonnements actifs", "scalar", {"source-table": ACCOUNTS, "aggregation": [["count"]],
                                               "filter": ["=", F(ACTIVE), True], "breakout": [F(ACTIVE)]}, {"scalar.field": "count"}),
    # original : comptes créés de juillet 2024 à avril 2025 (pic de 39 en octobre 2024), malgré le titre
    question("Abonnements actifs par mois", "line", {"source-table": ACCOUNTS, "aggregation": [["count"]],
             "filter": ["between", F(ACC_CREATED), "2024-07-01", "2025-04-30"],
             "breakout": [F(ACC_CREATED, {"temporal-unit": "month"})]},
             {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["count"]}),
    question("Nombre d'événements", "bar", {"source-table": EVENTS, "aggregation": [["count"]],
             "breakout": [F(EV_TS, {"temporal-unit": "month"})]},
             {"graph.dimensions": ["TIMESTAMP"], "graph.metrics": ["count"]}),
    question("Sièges inactifs", "scalar", {"source-table": ACCOUNTS, "aggregation": [["sum", F(SEATS)]],
                                            "filter": ["=", F(ACTIVE), False]}),
    question("Abonnements inactifs", "scalar", {"source-table": ACCOUNTS, "aggregation": [["count"]],
                                                 "filter": ["=", F(ACTIVE), False]}),
    question("Somme des paiements par pays", "map", {"source-table": INVOICES, "aggregation": [["sum", F(PAYMENT)]],
             "breakout": [F(COUNTRY, {"source-field": INV_ACCOUNT})]},
             {"map.type": "region", "map.region": "world_countries",
              "map.colors": ["#E1EDF9", "#A9CDF0", "#6FA8E0", "#3F86D1", "#1E5FAF"]}),
]

SUPER = "Mon super tableau de bord"   # « My awesome dashboard » : existe avant M2 (Nos analyses), 2 cartes au départ


def super_tableau(ids):
    """crée (si absent, recherché par son NOM : les instances de mise au point ont leurs propres id) ou remet à l'état
    de départ le tableau de bord « Mon super tableau de bord » : courbe en haut à gauche, barres en haut à droite"""
    d = next((x for x in api('GET', '/dashboard') if x['name'] == SUPER and not x.get('archived')), None)
    if d is None:
        d = api('POST', '/dashboard', {"name": SUPER, "collection_id": None})
    q = ids['questions']
    api('PUT', f"/dashboard/{d['id']}", {"width": "full", "dashcards": [
        {"id": -1, "card_id": q["Abonnements actifs par mois"], "row": 0, "col": 0, "size_x": 12, "size_y": 6},
        {"id": -2, "card_id": q["Nombre d'événements"], "row": 0, "col": 12, "size_x": 12, "size_y": 6}]})
    return d['id']


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for q in QUESTIONS:   # définitions à jour (idempotent : instances créées avant un changement de requête)
        api('PUT', f"/card/{ids['questions'][q['name']]}", {k: q[k] for k in ('dataset_query', 'visualization_settings', 'display')})
    super_tableau(ids)
    garder = set(ids['questions'].values())
    items = api('GET', f"/collection/{ids['collection']}/items")
    for it in items.get('data', items):
        if it['model'] == 'dashboard':
            api('DELETE', f"/dashboard/{it['id']}")
        elif it['model'] in ('card', 'dataset', 'metric') and it['id'] not in garder:
            api('DELETE', f"/card/{it['id']}")
    # questions enregistrées ailleurs par une prise (Nos analyses, collection personnelle) : supprimées aussi
    for c in api('GET', '/card?f=all'):
        if c['id'] not in garder and c.get('creator', {}).get('email', '').startswith('metabot') and not c.get('archived'):
            api('DELETE', f"/card/{c['id']}")
    for d in api('GET', '/dashboard'):
        if d.get('creator_id') and d['collection_id'] != ids['collection'] and d['name'].lower().startswith(('exemple', 'example')):
            api('DELETE', f"/dashboard/{d['id']}")
    print('reset ok'); sys.exit()

col = api('POST', '/collection', {"name": "Collection de l'entreprise", "parent_id": None})
ids = {"collection": col['id'], "questions": {}}
for q in QUESTIONS:
    q['collection_id'] = col['id']
    c = api('POST', '/card', q)
    ids['questions'][q['name']] = c['id']
super_tableau(ids)
json.dump(ids, open(ids_path, 'w'), ensure_ascii=False, indent=1)
try:
    api('POST', '/search/force-reindex')
except Exception as e:
    print('reindex :', e)
print('ok', open(ids_path).read())
