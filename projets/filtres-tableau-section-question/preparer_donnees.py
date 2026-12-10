#!/usr/bin/env python3
"""Données de « Filtrer un tableau de bord, une section ou une question » (refonte de Débutant 17), Metabase 0.65.9 FR.

Tableau de bord « Suivi commercial » (collection « Équipe commerciale »), trois sections ouvertes par un titre :
  filtre du TABLEAU DE BORD « Période » (12 derniers mois par défaut) -> relié à toutes les questions
  Titre « Ventes »                     Chiffre d'affaires par mois (courbe) | Meilleures ventes (barres, 5 produits)
  Titre « Clients »                    Nouveaux clients par mois (barres)   | Clients par source (barres)
  Titre « Comparer deux catégories »   Chiffre d'affaires par mois x 2 ; celle de gauche a déjà SON filtre de question
                                       « Catégorie » (Gizmo) ; celle de droite n'en a pas (ajouté pendant la vidéo)
Le filtre de SECTION « Catégorie » du titre « Ventes » est créé pendant la vidéo : absent au départ.

  python3 preparer_donnees.py            # création (une fois) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise
  python3 preparer_donnees.py --reset --etat 2   # pour déboguer la partie 3 : filtre de section déjà posé
"""
import json, os, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.path.join(HERE, 'ids.json')


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:800]}')


# base d'exemple 0.65.9 (GET /api/database/1/metadata)
PEOPLE, ORDERS, PRODUCTS = 1, 2, 3
O_USER, O_PRODUCT, O_SUBTOTAL, O_TOTAL, O_CREATED, O_QTY = 11, 14, 10, 5, 13, 2
U_CITY, U_STATE, U_SOURCE, U_NAME, U_CREATED = 53, 1, 30, 48, 50
P_TITLE, P_CATEGORY, P_VENDOR, P_PRICE, P_RATING = 17, 18, 34, 44, 16


def fk(f, via): return ["field", f, {"source-field": via}]
def fld(f, **o): return ["field", f, o or None]
def dim(f): return ["dimension", f, {"stage-number": 0}]


def mbql(q, table=ORDERS): return {"database": 1, "type": "query", "query": {"source-table": table, **q}}


def carte(nom, display, dq, vs=None):
    return {"name": nom, "display": display, "dataset_query": dq, "visualization_settings": vs or {}, "description": None}


ENTIER = {"decimals": 0}
CARTES = {
    'ca_mois': carte("Chiffre d'affaires par mois", "line",
                     mbql({"aggregation": [["sum", fld(O_TOTAL)]], "breakout": [fld(O_CREATED, **{"temporal-unit": "month"})]}),
                     {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["sum"], "graph.y_axis.title_text": "Chiffre d'affaires",
                      "graph.x_axis.title_text": "Mois", "column_settings": {'["name","sum"]': ENTIER}}),
    'top': carte("Meilleures ventes", "row",
                 mbql({"aggregation": [["sum", fld(O_TOTAL)]], "breakout": [fk(P_TITLE, O_PRODUCT)],
                       "order-by": [["desc", ["aggregation", 0]]], "limit": 5}),
                 {"graph.dimensions": ["TITLE"], "graph.metrics": ["sum"], "graph.x_axis.title_text": "Produit",
                  "graph.y_axis.title_text": "Chiffre d'affaires", "column_settings": {'["name","sum"]': ENTIER}}),
    'cli_mois': carte("Nouveaux clients par mois", "bar",
                      mbql({"aggregation": [["count"]], "breakout": [fld(U_CREATED, **{"temporal-unit": "month"})]}, PEOPLE),
                      {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["count"], "graph.y_axis.title_text": "Nouveaux clients",
                       "graph.x_axis.title_text": "Mois"}),
    'sources': carte("Clients par source", "bar",
                     mbql({"aggregation": [["count"]], "breakout": [fld(U_SOURCE)], "order-by": [["desc", ["aggregation", 0]]]}, PEOPLE),
                     {"graph.dimensions": ["SOURCE"], "graph.metrics": ["count"], "graph.y_axis.title_text": "Clients",
                      "graph.x_axis.title_text": "Source"}),
}

P_PERIODE = {"id": "p_periode", "name": "Période", "slug": "periode", "type": "date/all-options", "sectionId": "date",
             "default": "past12months"}
P_SECTION = {"id": "p_cat_ventes", "name": "Catégorie", "slug": "categorie", "type": "string/=", "sectionId": "string"}
P_CMP_A = {"id": "p_cat_a", "name": "Catégorie 1", "slug": "categorie_1", "type": "string/=", "sectionId": "string",
           "default": ["Gizmo"]}

DATE = {'ca_mois': fld(O_CREATED), 'top': fld(O_CREATED), 'cli_mois': fld(U_CREATED), 'sources': fld(U_CREATED)}
CAT = fk(P_CATEGORY, O_PRODUCT)


def titre(i, row, texte, inline=()):
    return {"id": i, "card_id": None, "row": row, "col": 0, "size_x": 24, "size_y": 1, "inline_parameters": list(inline),
            "parameter_mappings": [], "series": [],
            "visualization_settings": {"virtual_card": {"name": None, "display": "heading", "visualization_settings": {},
                                                        "dataset_query": {}, "archived": False},
                                       "text": texte, "dashcard.background": False}}


def dc(i, k, ids, row, col, extra=(), inline=()):
    cid = ids['cartes'][k]
    mp = [{"parameter_id": "p_periode", "card_id": cid, "target": dim(DATE[k])}]
    mp += [{"parameter_id": p, "card_id": cid, "target": dim(CAT)} for p in extra]
    return {"id": i, "card_id": cid, "row": row, "col": col, "size_x": 12, "size_y": 4, "inline_parameters": list(inline),
            "parameter_mappings": mp, "series": [], "visualization_settings": {}}


def etat_depart(ids, etat):
    sec = ["p_cat_ventes"] if etat >= 2 else []
    D = [
        titre(-1, 0, "Ventes", sec),
        dc(-2, 'ca_mois', ids, 1, 0, sec), dc(-3, 'top', ids, 1, 12, sec),
        titre(-4, 5, "Clients"),
        dc(-5, 'cli_mois', ids, 6, 0), dc(-6, 'sources', ids, 6, 12),
        titre(-7, 10, "Comparer deux catégories"),
        dc(-8, 'ca_mois', ids, 11, 0, ["p_cat_a"], ["p_cat_a"]), dc(-9, 'ca_mois', ids, 11, 12),
    ]
    params = [P_PERIODE, P_CMP_A] + ([P_SECTION] if etat >= 2 else [])
    api('PUT', f"/dashboard/{ids['dash']}", {"dashcards": [], "parameters": []})
    api('PUT', f"/dashboard/{ids['dash']}", {"name": "Suivi commercial", "dashcards": D, "parameters": params,
                                             "collection_id": ids['coll'], "width": "full", "auto_apply_filters": True,
                                             "description": None, "archived": False})


NOMS_CHAMPS = {U_CITY: "Ville", U_STATE: "État", U_SOURCE: "Source", U_NAME: "Nom", U_CREATED: "Date d'inscription",
               P_TITLE: "Titre", P_CATEGORY: "Catégorie", P_VENDOR: "Fournisseur", P_PRICE: "Prix", P_RATING: "Note",
               O_PRODUCT: "Produit", O_USER: "Client", O_QTY: "Quantité", O_CREATED: "Date de commande",
               O_SUBTOTAL: "Sous-total", O_TOTAL: "Total", 6: "Taxe", 3: "Remise",
               15: "EAN", 51: "Adresse", 7: "E-mail", 54: "Mot de passe", 12: "Date de naissance", 61: "Code postal",
               52: "Latitude", 58: "Longitude", 63: "Date de création"}
FORMAT_FR = {"value": {"type/Number": {"number_separators": ", "},
                       "type/Temporal": {"date_style": "MMMM, YYYY", "date_abbreviate": False, "time_style": "HH:mm"}}}


def remettre(ids, etat):
    api('PUT', '/setting/custom-formatting', FORMAT_FR)
    for f, nom in NOMS_CHAMPS.items():
        api('PUT', f'/field/{f}', {"display_name": nom})
    for k, v in CARTES.items():
        api('PUT', f"/card/{ids['cartes'][k]}", {x: v[x] for x in ('name', 'display', 'dataset_query', 'visualization_settings')})
    etat_depart(ids, etat)


etat = int(sys.argv[sys.argv.index('--etat') + 1]) if '--etat' in sys.argv else 0
if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    remettre(ids, etat)
    print('reset ok', ids['dash'], 'etat', etat); sys.exit()

ids = {'cartes': {}}
ids['coll'] = api('POST', '/collection', {"name": "Équipe commerciale", "color": "#509EE3"})['id']
for k, v in CARTES.items():
    ids['cartes'][k] = api('POST', '/card', {**v, "collection_id": ids['coll']})['id']
ids['dash'] = api('POST', '/dashboard', {"name": "Suivi commercial", "collection_id": ids['coll']})['id']
json.dump(ids, open(ids_path, 'w'), indent=1)
remettre(ids, etat)
api('POST', '/search/force-reindex')
print('ok', json.dumps(ids))
