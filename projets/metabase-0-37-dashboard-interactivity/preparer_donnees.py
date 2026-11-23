#!/usr/bin/env python3
"""Données de « Metabase 0.37 dashboard interactivity » (082), rejouée dans Metabase 0.65 en français.

L'original montre deux tableaux de bord déjà construits, dans « Our analytics » (= « Nos analyses ») :
  1. « Orders Overview » → « Aperçu des commandes » : filtres Order Date / Category / User Source / State / City
     (le doublon « User Source » de l'original n'est pas repris), 9 cartes :
       Total transactions (nombre) | Sales for each product category (SQL) (barres, recoupe le filtre Catégorie) |
       Sales per state (carte des États, recoupe le filtre État) ;
       Average quantity per month (courbe) | Sales per product (tableau, clic → tableau de bord 2 avec Produit et État) |
       Sales by coordinates (carte en grille) ;
       Sales per source (aires) | Top Customers (tableau) ;
       Reviews (tableau, colonne ID → site externe « Info about #487 »).
     Le filtre City est **lié** au filtre State (n'affiche que les villes de l'État choisi).
  2. « Individual Product Metrics » → « Indicateurs par produit » : filtres Product / State, lien « < Back to the Orders
     Overview », titre « Details for {{Product}} », 4 nombres (YoY Orders, # Orders, Revenue, Total Quantity),
     courbe « Orders per Week », aires, avis.
Tous les comportements au clic sont déjà réglés au début de la vidéo (l'original les montre en mode édition).

  python3 preparer_donnees.py            # création (une fois, Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : tableaux de bord remis dans leur état de départ
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE). MB_BASE / MB_IDS pour une instance de travail.
"""
import json, os, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.environ.get('MB_IDS', os.path.join(HERE, 'ids.json'))
URL_NOMBRE = 'https://nombres.exemple.org/{{ID}}'   # « site externe » : servi localement par scenes.js (page.route)


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:600]}')


# base d'exemple 0.65.6 (GET /api/database/1/metadata)
PEOPLE, ORDERS, PRODUCTS, REVIEWS = 1, 2, 3, 4
O_ID, O_USER, O_PRODUCT, O_SUBTOTAL, O_TOTAL, O_CREATED, O_QTY = 9, 11, 14, 10, 5, 13, 2
U_ID, U_NAME, U_CITY, U_STATE, U_SOURCE, U_LAT, U_LON = 4, 48, 53, 1, 30, 52, 58
P_TITLE, P_CATEGORY = 17, 18
R_ID, R_PRODUCT, R_REVIEWER, R_RATING, R_BODY, R_CREATED = 59, 65, 67, 19, 69, 55


def fk(f, via):
    return ["field", f, {"source-field": via}]


def fld(f, **o):
    return ["field", f, o or None]


def mbql(q, table=ORDERS):
    return {"database": 1, "type": "query", "query": {"source-table": table, **q}}


def carte(nom, display, dq, vs=None):
    return {"name": nom, "display": display, "dataset_query": dq, "visualization_settings": vs or {},
            "collection_id": None}


SQL = """SELECT PRODUCTS.CATEGORY AS "Catégorie", COUNT(*) AS "Ventes"
FROM ORDERS
JOIN PRODUCTS ON ORDERS.PRODUCT_ID = PRODUCTS.ID
JOIN PEOPLE ON ORDERS.USER_ID = PEOPLE.ID
WHERE 1 = 1
  [[AND {{date}}]]
  [[AND {{source}}]]
  [[AND {{etat}}]]
  [[AND {{ville}}]]
GROUP BY PRODUCTS.CATEGORY
ORDER BY COUNT(*) DESC"""


def tag(nom, libelle, fid, wtype):
    return {"id": nom, "name": nom, "display-name": libelle, "type": "dimension", "dimension": ["field", fid, None],
            "widget-type": wtype}


CARTES = {
    'total': carte("Total des transactions", "scalar", mbql({"aggregation": [["count"]]})),
    'sql': carte("Ventes par catégorie de produit (SQL)", "bar",
                 {"database": 1, "type": "native", "native": {"query": SQL, "template-tags": {
                     "date": tag("date", "Date", O_CREATED, "date/all-options"),
                     "source": tag("source", "Source", U_SOURCE, "string/="),
                     "etat": tag("etat", "État", U_STATE, "string/="),
                     "ville": tag("ville", "Ville", U_CITY, "string/=")}}},
                 {"graph.dimensions": ["Catégorie"], "graph.metrics": ["Ventes"], "graph.x_axis.title_text": "Catégorie",
                  "graph.show_values": False, "series_settings": {"Ventes": {"color": "#8FD9E8"}}}),
    'etats': carte("Ventes par État", "map", mbql({"aggregation": [["count"]], "breakout": [fk(U_STATE, O_USER)]}),
                   {"map.type": "region", "map.region": "us_states"}),
    'quantite': carte("Quantité moyenne par mois", "line",
                      mbql({"aggregation": [["avg", fld(O_QTY)]],
                            "breakout": [fld(O_CREATED, **{"temporal-unit": "month"})]}),
                      {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["avg"],
                       "series_settings": {"avg": {"color": "#F9D45C"}}}),
    'produits': carte("Ventes par produit", "table",
                      mbql({"aggregation": [["count"]], "breakout": [fk(P_TITLE, O_PRODUCT)],
                            "order-by": [["desc", ["aggregation", 0]]]})),
    'coords': carte("Ventes par coordonnées", "map",
                    mbql({"aggregation": [["count"]],
                          "breakout": [["field", U_LAT, {"source-field": O_USER, "binning": {"strategy": "bin-width", "bin-width": 1}}],
                                       ["field", U_LON, {"source-field": O_USER, "binning": {"strategy": "bin-width", "bin-width": 1}}]]}),
                    {"map.type": "grid"}),
    'sources': carte("Ventes par source", "area",
                     mbql({"aggregation": [["count"]],
                           "breakout": [fld(O_CREATED, **{"temporal-unit": "week"}), fk(U_SOURCE, O_USER)],
                           "filter": ["time-interval", fld(O_CREATED), -6, "month"]}),
                     {"stackable.stack_type": "stacked"}),
    'clients': carte("Meilleurs clients", "table",
                     mbql({"aggregation": [["sum", fld(O_SUBTOTAL)]], "breakout": [fld(O_USER), fk(U_NAME, O_USER)],
                           "order-by": [["desc", ["aggregation", 0]]], "limit": 10})),
    'avis': carte("Avis", "table", mbql({"order-by": [["desc", fld(R_CREATED)]],
                                         "fields": [fld(R_ID), fld(R_PRODUCT), fld(R_REVIEWER), fld(R_RATING),
                                                    fld(R_BODY), fld(R_CREATED)]}, REVIEWS)),
    # tableau de bord 2 : filtré par produit (titre) et État
    'p_annee': carte("Commandes sur un an", "smartscalar",
                     mbql({"aggregation": [["count"]], "breakout": [fld(O_CREATED, **{"temporal-unit": "year"})]})),
    'p_nb': carte("Nb de commandes", "scalar", mbql({"aggregation": [["count"]]})),
    'p_ca': carte("Chiffre d'affaires", "scalar", mbql({"aggregation": [["sum", fld(O_SUBTOTAL)]]}),
                  {"column_settings": {'["name","sum"]': {"decimals": 2}}}),
    'p_qte': carte("Quantité totale", "scalar", mbql({"aggregation": [["sum", fld(O_QTY)]]})),
    'p_semaine': carte("Commandes par semaine", "line",
                       mbql({"aggregation": [["count"]], "breakout": [fld(O_CREATED, **{"temporal-unit": "week"})]})),
}

# ---------------------------------------------------------------- tableau de bord 1
D1_PARAMS = [
    {"id": "p_date", "name": "Date de commande", "slug": "date_de_commande", "type": "date/all-options",
     "sectionId": "date"},
    {"id": "p_cat", "name": "Catégorie", "slug": "categorie", "type": "string/=", "sectionId": "string"},
    {"id": "p_source", "name": "Source de l'utilisateur", "slug": "source", "type": "string/=", "sectionId": "string"},
    {"id": "p_etat", "name": "État", "slug": "etat", "type": "string/=", "sectionId": "location"},
    {"id": "p_ville", "name": "Ville", "slug": "ville", "type": "string/=", "sectionId": "location",
     "filteringParameters": ["p_etat"]},   # filtre lié : villes de l'État choisi
]
D2_PARAMS = [
    {"id": "q_produit", "name": "Produit", "slug": "produit", "type": "string/=", "sectionId": "string"},
    {"id": "q_etat", "name": "État", "slug": "etat", "type": "string/=", "sectionId": "location"},
]


def dim(f):
    return ["dimension", f, {"stage-number": 0}]


def maps_commandes(card_id, pids):
    """filtres de D1 sur une question construite sur Orders"""
    cibles = {"p_date": fld(O_CREATED), "p_cat": fk(P_CATEGORY, O_PRODUCT), "p_source": fk(U_SOURCE, O_USER),
              "p_etat": fk(U_STATE, O_USER), "p_ville": fk(U_CITY, O_USER),
              "q_produit": fk(P_TITLE, O_PRODUCT), "q_etat": fk(U_STATE, O_USER)}
    return [{"parameter_id": p, "card_id": card_id, "target": dim(cibles[p])} for p in pids]


def maps_sql(card_id):
    return [{"parameter_id": p, "card_id": card_id, "target": ["dimension", ["template-tag", t], {"stage-number": 0}]}
            for p, t in (("p_date", "date"), ("p_source", "source"), ("p_etat", "etat"), ("p_ville", "ville"))]


def texte(i, row, col, sx, sy, txt, extra=None):
    return {"id": i, "card_id": None, "row": row, "col": col, "size_x": sx, "size_y": sy, "parameter_mappings": [],
            "visualization_settings": {"virtual_card": {"name": None, "display": "text", "visualization_settings": {},
                                                        "dataset_query": {}, "archived": False}, "text": txt,
                                       **(extra or {})}}


def dc(i, cid, row, col, sx, sy, maps=None, vs=None):
    return {"id": i, "card_id": cid, "row": row, "col": col, "size_x": sx, "size_y": sy,
            "parameter_mappings": maps or [], "visualization_settings": vs or {}}


def disposition(ids):
    c = ids['cartes']
    tous = ["p_date", "p_cat", "p_source", "p_etat", "p_ville"]
    cb_filtre = lambda pid, col, nom=None: {"click_behavior": {"type": "crossfilter", "parameterMapping": {
        pid: {"id": pid, "source": {"type": "column", "id": col, "name": nom or col},
              "target": {"type": "parameter", "id": pid}}}}}
    d1 = [
        dc(-1, c["total"], 0, 0, 9, 5, maps_commandes(c['total'], tous), {"card.title": "Total des transactions"}),
        dc(-2, c["sql"], 0, 9, 6, 5, maps_sql(c['sql']), cb_filtre("p_cat", "Catégorie")),
        dc(-3, c["etats"], 0, 15, 9, 5, maps_commandes(c['etats'], tous), cb_filtre("p_etat", "STATE", "État")),
        dc(-4, c['quantite'], 5, 0, 9, 8, maps_commandes(c['quantite'], tous)),
        dc(-5, c['produits'], 5, 9, 6, 8, maps_commandes(c['produits'], tous), {"column_settings": {
            '["name","TITLE"]': {"click_behavior": {
                "type": "link", "linkType": "dashboard", "targetId": ids['d2'],
                "linkTextTemplate": "Détails : {{TITLE}}",
                "parameterMapping": {
                    "q_produit": {"id": "q_produit", "source": {"type": "column", "id": "TITLE", "name": "Titre"},
                                  "target": {"type": "parameter", "id": "q_produit"}},
                    "q_etat": {"id": "q_etat", "source": {"type": "parameter", "id": "p_etat", "name": "État"},
                               "target": {"type": "parameter", "id": "q_etat"}}}}}}}),
        dc(-6, c['coords'], 5, 15, 9, 8, maps_commandes(c['coords'], tous)),
        dc(-7, c['sources'], 13, 0, 15, 7, maps_commandes(c['sources'], tous)),
        dc(-8, c['clients'], 13, 15, 9, 7, maps_commandes(c['clients'], tous)),
        dc(-9, c['avis'], 20, 0, 24, 9, [], {"column_settings": {
            '["name","ID"]': {"click_behavior": {"type": "link", "linkType": "url", "linkTemplate": URL_NOMBRE,
                                                 "linkTextTemplate": "Infos sur le n° {{ID}}"}},
            '["name","CREATED_AT"]': {}},
            "table.columns": [{"name": n, "enabled": n != "CREATED_AT"}
                              for n in ("ID", "PRODUCT_ID", "REVIEWER", "RATING", "BODY", "CREATED_AT")]}),
    ]
    pp = ["q_produit", "q_etat"]
    d2 = [
        texte(-1, 0, 0, 24, 1, f"### [< Retour à l'aperçu des commandes](/dashboard/{ids['d1']}?date_de_commande=&categorie=&source=&etat=&ville=)",
              {"dashcard.background": False}),
        texte(-2, 1, 0, 24, 3, "# Détails : {{produit}}", {"text.align_horizontal": "center",
                                                             "text.align_vertical": "middle"}),
        dc(-3, c['p_annee'], 4, 0, 6, 3, maps_commandes(c['p_annee'], pp)),
        dc(-4, c['p_nb'], 4, 6, 6, 3, maps_commandes(c['p_nb'], pp)),
        dc(-5, c['p_ca'], 4, 12, 6, 3, maps_commandes(c['p_ca'], pp)),
        dc(-6, c['p_qte'], 4, 18, 6, 3, maps_commandes(c['p_qte'], pp)),
        dc(-7, c['p_semaine'], 7, 0, 24, 6, maps_commandes(c['p_semaine'], pp)),
    ]
    # carte texte « Détails : {{produit}} » reliée au filtre Produit
    d2[1]['parameter_mappings'] = [{"parameter_id": "q_produit", "card_id": None,
                                    "target": ["text-tag", "produit"]}]
    return d1, d2


# noms de colonnes de la base d'exemple (anglais) affichés dans l'interface : « Rechercher par City », « STATE colonne »,
# « Product → Title », en-têtes des avis (QA) -> noms français (display_name ; les noms SQL et les comportements au clic,
# qui visent le nom de colonne, ne changent pas)
NOMS_CHAMPS = {U_CITY: "Ville", U_STATE: "État", U_SOURCE: "Source", U_NAME: "Nom", P_TITLE: "Titre", P_CATEGORY: "Catégorie",
               O_PRODUCT: "Produit", O_USER: "Utilisateur", O_QTY: "Quantité", O_CREATED: "Date de création",
               O_SUBTOTAL: "Sous-total", R_PRODUCT: "Produit", R_REVIEWER: "Auteur", R_RATING: "Note", R_BODY: "Avis",
               R_CREATED: "Date de création"}


def remettre(ids):
    for f, nom in NOMS_CHAMPS.items():
        api('PUT', f'/field/{f}', {"display_name": nom})
    # site-url factice (configurer_metabase.py) : les destinations personnalisées « tableau de bord » deviennent des
    # liens absolus vers ce domaine (page d'erreur) -> l'URL réelle de l'instance
    api('PUT', '/setting/site-url', {"value": base})
    d1, d2 = disposition(ids)
    for did, params, dcs, nom in ((ids['d2'], D2_PARAMS, d2, "Indicateurs par produit"),
                                  (ids['d1'], D1_PARAMS, d1, "Aperçu des commandes")):
        api('PUT', f'/dashboard/{did}', {"name": nom, "parameters": params, "dashcards": dcs, "collection_id": None,
                                         "width": "full"})


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    api('PUT', f"/card/{ids['cartes']['coords']}", {"dataset_query": CARTES['coords']['dataset_query']})
    remettre(ids)
    print('reset ok', ids['d1'], ids['d2'])
    sys.exit()

ids = {'cartes': {}}
for k, v in CARTES.items():
    ids['cartes'][k] = api('POST', '/card', v)['id']
ids['d2'] = api('POST', '/dashboard', {"name": "Indicateurs par produit", "collection_id": None})['id']
ids['d1'] = api('POST', '/dashboard', {"name": "Aperçu des commandes", "collection_id": None})['id']
json.dump(ids, open(ids_path, 'w'), indent=1)
remettre(ids)
api('POST', '/search/force-reindex')
print('ok', json.dumps(ids))
