#!/usr/bin/env python3
"""Données propres à CETTE vidéo (033, « New in Metabase 55: Boolean filters on dashboards ») :
le tableau de bord « Secret dashboard » de l'original, traduit « Tableau de bord secret », dans « Nos analyses »,
avec ses 4 cartes sur la table Accounts de la base d'exemple (mêmes chiffres que l'original : 2 495 comptes,
2 031 « false » / 464 « true ») :
  - « Abonnements actifs » : anneau, nombre de comptes par Active Subscription ;
  - « Source » : barres horizontales, nombre de comptes par Source (Invite, Google, Facebook), décroissant ;
  - « Comptes par mois » : courbe, nombre de comptes par Created At : mois ;
  - « Comptes par pays » : carte du monde, nombre de comptes par Country.
Le filtre booléen « Abonnement actif » est créé PENDANT la vidéo : il n'existe pas au départ.
  python3 preparer_donnees.py            # création (une fois) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : remet le tableau de bord dans l'état de départ
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE). IDs de champs = base d'exemple Metabase 0.65.6.3.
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

ACCOUNTS, ACTIVE, SOURCE, CREATED_AT, COUNTRY = 6, 42, 41, 31, 56
ids_path = os.path.join(HERE, 'ids.json')
TXT = {
    'dash': 'Tableau de bord secret',
    'q1': 'Abonnements actifs', 'q2': 'Source', 'q3': 'Comptes par mois', 'q4': 'Comptes par pays',
    'nombre': 'Nombre', 'faux': 'faux', 'vrai': 'vrai',
}

def nombre():
    return [["aggregation-options", ["count"], {"name": "count", "display-name": TXT['nombre']}]]

def requete(**q):
    return {"database": 1, "type": "query", "query": {"source-table": ACCOUNTS, "aggregation": nombre(), **q}}

def questions():
    q1 = {"name": TXT['q1'], "display": "pie", "collection_id": None,
          "dataset_query": requete(breakout=[["field", ACTIVE, None]]),
          "visualization_settings": {"version": 2, "pie.dimension": ["ACTIVE_SUBSCRIPTION"], "pie.metric": "count",
                                     "pie.show_legend": True, "pie.percent_visibility": "inside",
                                     # SQLite : booléens rendus 0/1 -> noms et couleurs de l'original (faux rouge, vrai turquoise)
                                     "pie.rows": [
                                         {"key": "0", "name": TXT['faux'], "originalName": "0", "color": "#EF8C8C", "defaultColor": False,
                                          "enabled": True, "hidden": False, "isOther": False},
                                         {"key": "1", "name": TXT['vrai'], "originalName": "1", "color": "#98D9D9", "defaultColor": False,
                                          "enabled": True, "hidden": False, "isOther": False}]}}
    q2 = {"name": TXT['q2'], "display": "row", "collection_id": None,
          "dataset_query": requete(breakout=[["field", SOURCE, None]],
                                   filter=["=", ["field", SOURCE, None], "Invite", "Google", "Facebook"],
                                   **{"order-by": [["desc", ["aggregation", 0]]]}),
          "visualization_settings": {"version": 2, "graph.dimensions": ["SOURCE"], "graph.metrics": ["count"],
                                     "graph.show_values": True, "graph.x_axis.title_text": "", "graph.y_axis.title_text": "",
                                     "graph.x_axis.labels_enabled": False, "graph.y_axis.labels_enabled": False}}
    q3 = {"name": TXT['q3'], "display": "line", "collection_id": None,
          "dataset_query": requete(breakout=[["field", CREATED_AT, {"temporal-unit": "month"}]]),
          "visualization_settings": {"version": 2, "graph.dimensions": ["CREATED_AT"], "graph.metrics": ["count"],
                                     "graph.y_axis.title_text": TXT['nombre'], "graph.x_axis.title_text": "Created At : mois"}}
    q4 = {"name": TXT['q4'], "display": "map", "collection_id": None,
          "dataset_query": requete(breakout=[["field", COUNTRY, None]]),
          "visualization_settings": {"version": 2, "map.type": "region", "map.region": "world_countries",
                                     "map.dimension": "COUNTRY", "map.metric": "count"}}
    return q1, q2, q3, q4

def etat_depart(ids):
    pos = [(0, 0), (0, 12), (8, 0), (8, 12)]
    dashcards = [{"id": -(i + 1), "card_id": ids[k], "row": r, "col": c, "size_x": 12, "size_y": 8,
                  "parameter_mappings": [], "series": [], "visualization_settings": {}, "inline_parameters": []}
                 for i, (k, (r, c)) in enumerate(zip(('q1', 'q2', 'q3', 'q4'), pos))]
    api('PUT', f"/dashboard/{ids['dash']}", {"dashcards": [], "parameters": []})
    api('PUT', f"/dashboard/{ids['dash']}", {"name": TXT['dash'], "dashcards": dashcards, "parameters": [],
                                             "width": "fixed", "archived": False, "auto_apply_filters": True})

if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for k, q in zip(('q1', 'q2', 'q3', 'q4'), questions()):
        api('PUT', f"/card/{ids[k]}", q)
    etat_depart(ids)
    print('reset ok'); sys.exit()

qs = [api('POST', '/card', q) for q in questions()]
d = api('POST', '/dashboard', {"name": TXT['dash'], "collection_id": None})
ids = {"q1": qs[0]['id'], "q2": qs[1]['id'], "q3": qs[2]['id'], "q4": qs[3]['id'], "dash": d['id']}
json.dump(ids, open(ids_path, 'w'))
etat_depart(ids)
print('ok', ids)
