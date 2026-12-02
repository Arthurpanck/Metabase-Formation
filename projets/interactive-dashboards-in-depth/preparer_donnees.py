#!/usr/bin/env python3
"""Données de « Tableaux de bord interactifs » (création originale, refonte R2), Metabase 0.65.8 en français.

Histoire : Claire, responsable commerciale, part de la vue d'ensemble (« Pilotage commercial ») et descend jusqu'au détail
d'un produit (« Fiche produit »). Toutes les questions portent sur les 12 mois précédents (la base d'exemple s'étend dans
le futur : sans cette borne, les courbes finiraient en 2029).

  1. « Pilotage commercial » (Nos analyses) — filtres Catégorie, État, Ville :
       Chiffre d'affaires | Commandes | Panier moyen            (nombres)
       Chiffre d'affaires par mois (courbe) | Chiffre d'affaires par catégorie (barres)
       Chiffre d'affaires par État (carte des régions) | Meilleurs produits (tableau Titre / CA)
  2. « Fiche produit » — filtres Produit, État ; onglets « Ventes » et « Avis » :
       lien de retour (carte de lien), titre « {{produit}} », 3 nombres, courbe des commandes ; onglet Avis : tableau des avis.

État de départ (--reset) = AUCUN réglage d'interactivité : la vidéo les fait elle-même, partie par partie. Pour déboguer
une scène isolée, `--etat N` pose les réglages que les parties précédentes auraient faits :
  --etat 2   filtrage croisé barres -> Catégorie (et carte -> État, toujours préréglé)
  --etat 3   + filtre Ville lié à État
  --etat 4   + clic sur un produit -> Fiche produit (Produit + État)
  --etat 5   + carte de lien de retour sur la Fiche produit
La carte des États a TOUJOURS son filtrage croisé vers État (la vidéo dit « réglée de la même façon »).
Les deux cartes « sélecteurs » ne sont PAS reliées à leur propre filtre (barres <-> Catégorie, carte <-> État) : elles
restent complètes après un clic, conseil de la documentation (« Interactive dashboards »).

  python3 preparer_donnees.py              # création (une fois, Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset      # avant CHAQUE prise
  python3 preparer_donnees.py --reset --etat 3
"""
import json, os, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.environ.get('MB_IDS', os.path.join(HERE, 'ids.json'))


def api(m, p, b=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': sid, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:800]}')


# base d'exemple 0.65.8 (GET /api/database/1/metadata)
PEOPLE, ORDERS, PRODUCTS, REVIEWS = 1, 2, 3, 4
O_ID, O_USER, O_PRODUCT, O_SUBTOTAL, O_TOTAL, O_CREATED, O_QTY = 9, 11, 14, 10, 5, 13, 2
U_CITY, U_STATE, U_SOURCE, U_NAME = 53, 1, 30, 48
P_ID, P_TITLE, P_CATEGORY, P_VENDOR, P_PRICE, P_RATING = 8, 17, 18, 34, 44, 16
R_ID, R_PRODUCT, R_REVIEWER, R_RATING, R_BODY, R_CREATED = 59, 65, 67, 19, 69, 55


def fk(f, via):
    return ["field", f, {"source-field": via}]


def fld(f, **o):
    return ["field", f, o or None]


DOUZE_MOIS = ["time-interval", fld(O_CREATED), -12, "month"]


def mbql(q, table=ORDERS, filtre=True):
    if filtre and table == ORDERS:
        q = {**q, "filter": DOUZE_MOIS}
    return {"database": 1, "type": "query", "query": {"source-table": table, **q}}


def carte(nom, display, dq, vs=None, desc=None):
    return {"name": nom, "display": display, "dataset_query": dq, "visualization_settings": vs or {},
            "collection_id": None, "description": desc}


ENTIER = {"decimals": 0}
CARTES = {
    'ca': carte("Chiffre d'affaires", "scalar", mbql({"aggregation": [["sum", fld(O_TOTAL)]]}),
                {"column_settings": {'["name","sum"]': ENTIER}}),
    'nb': carte("Commandes", "scalar", mbql({"aggregation": [["count"]]})),
    'panier': carte("Panier moyen", "scalar", mbql({"aggregation": [["avg", fld(O_TOTAL)]]}),
                    {"column_settings": {'["name","avg"]': {"decimals": 2}}}),
    'mois': carte("Chiffre d'affaires par mois", "line",
                  mbql({"aggregation": [["sum", fld(O_TOTAL)]], "breakout": [fld(O_CREATED, **{"temporal-unit": "month"})]}),
                  {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["sum"], "graph.y_axis.title_text": "Chiffre d'affaires",
                   "column_settings": {'["name","sum"]': ENTIER}}),
    'categorie': carte("Chiffre d'affaires par catégorie", "bar",
                       mbql({"aggregation": [["sum", fld(O_TOTAL)]], "breakout": [fk(P_CATEGORY, O_PRODUCT)],
                             "order-by": [["desc", ["aggregation", 0]]]}),
                       {"graph.dimensions": ["CATEGORY"], "graph.metrics": ["sum"], "graph.y_axis.title_text": "Chiffre d'affaires",
                        "graph.x_axis.title_text": "Catégorie", "column_settings": {'["name","sum"]': ENTIER}}),
    'etats': carte("Chiffre d'affaires par État", "map",
                   mbql({"aggregation": [["sum", fld(O_TOTAL)]], "breakout": [fk(U_STATE, O_USER)]}),
                   {"map.type": "region", "map.region": "us_states", "column_settings": {'["name","sum"]': ENTIER}}),
    'produits': carte("Meilleurs produits", "table",
                      mbql({"aggregation": [["sum", fld(O_TOTAL)]], "breakout": [fk(P_TITLE, O_PRODUCT)],
                            "order-by": [["desc", ["aggregation", 0]]], "limit": 20}),
                      {"column_settings": {'["name","sum"]': {**ENTIER, "column_title": "Chiffre d'affaires"}}}),
    # Fiche produit
    'f_ca': carte("Chiffre d'affaires du produit", "scalar", mbql({"aggregation": [["sum", fld(O_TOTAL)]]}),
                  {"column_settings": {'["name","sum"]': ENTIER}}),
    'f_nb': carte("Commandes du produit", "scalar", mbql({"aggregation": [["count"]]})),
    'f_qte': carte("Quantité vendue", "scalar", mbql({"aggregation": [["sum", fld(O_QTY)]]})),
    'f_mois': carte("Commandes du produit par mois", "bar",
                    mbql({"aggregation": [["count"]], "breakout": [fld(O_CREATED, **{"temporal-unit": "month"})]}),
                    {"graph.dimensions": ["CREATED_AT"], "graph.metrics": ["count"], "graph.y_axis.title_text": "Commandes",
                     "graph.x_axis.title_text": "Mois"}),
    'f_avis': carte("Avis des clients", "table",
                    {"database": 1, "type": "query", "query": {
                        "source-table": REVIEWS, "order-by": [["desc", fld(R_CREATED)]],
                        "filter": ["time-interval", fld(R_CREATED), -36, "month"],
                        "fields": [fld(R_CREATED, **{"temporal-unit": "day"}), fld(R_REVIEWER), fld(R_RATING), fld(R_BODY)]}}),
    'f_note': carte("Note moyenne", "scalar",
                    {"database": 1, "type": "query", "query": {"source-table": REVIEWS,
                                                               "aggregation": [["avg", fld(R_RATING)]]}},
                    {"column_settings": {'["name","avg"]': {"decimals": 1}}}),
}

D1_PARAMS = [
    {"id": "p_cat", "name": "Catégorie", "slug": "categorie", "type": "string/=", "sectionId": "string"},
    {"id": "p_etat", "name": "État", "slug": "etat", "type": "string/=", "sectionId": "location"},
    {"id": "p_ville", "name": "Ville", "slug": "ville", "type": "string/=", "sectionId": "location"},
]
D2_PARAMS = [
    {"id": "q_produit", "name": "Produit", "slug": "produit", "type": "string/=", "sectionId": "string"},
    {"id": "q_etat", "name": "État", "slug": "etat", "type": "string/=", "sectionId": "location"},
]


def dim(f):
    return ["dimension", f, {"stage-number": 0}]


def maps(card_id, pids):
    cibles = {"p_cat": fk(P_CATEGORY, O_PRODUCT), "p_etat": fk(U_STATE, O_USER), "p_ville": fk(U_CITY, O_USER),
              "q_produit": fk(P_TITLE, O_PRODUCT), "q_etat": fk(U_STATE, O_USER)}
    return [{"parameter_id": p, "card_id": card_id, "target": dim(cibles[p])} for p in pids]


def maps_avis(card_id):
    return [{"parameter_id": "q_produit", "card_id": card_id, "target": dim(fk(P_TITLE, R_PRODUCT))}]


def virtuel(i, row, col, sx, sy, display, vs, tab=None):
    d = {"id": i, "card_id": None, "row": row, "col": col, "size_x": sx, "size_y": sy, "parameter_mappings": [],
         "visualization_settings": {"virtual_card": {"name": None, "display": display, "visualization_settings": {},
                                                     "dataset_query": {}, "archived": False}, **vs}}
    if tab is not None: d["dashboard_tab_id"] = tab
    return d


def dc(i, cid, row, col, sx, sy, mp=None, vs=None, tab=None):
    d = {"id": i, "card_id": cid, "row": row, "col": col, "size_x": sx, "size_y": sy,
         "parameter_mappings": mp or [], "visualization_settings": vs or {}}
    if tab is not None: d["dashboard_tab_id"] = tab
    return d


def croise(pid, col, nom):
    return {"click_behavior": {"type": "crossfilter", "parameterMapping": {
        pid: {"id": pid, "source": {"type": "column", "id": col, "name": nom}, "target": {"type": "parameter", "id": pid}}}}}


def disposition(ids, etat):
    c = ids['cartes']
    tous = ["p_cat", "p_etat", "p_ville"]
    titre_col = {"column_title": "Produit"}
    vs_produits = {"column_settings": {'["name","TITLE"]': titre_col}}
    if etat >= 4:
        vs_produits = {"column_settings": {'["name","TITLE"]': {**titre_col, "click_behavior": {
            "type": "link", "linkType": "dashboard", "targetId": ids['d2'],
            "parameterMapping": {
                "q_produit": {"id": "q_produit", "source": {"type": "column", "id": "TITLE", "name": "Titre"},
                              "target": {"type": "parameter", "id": "q_produit"}},
                "q_etat": {"id": "q_etat", "source": {"type": "parameter", "id": "p_etat", "name": "État"},
                           "target": {"type": "parameter", "id": "q_etat"}}}}}}}
    d1 = [
        dc(-1, c['ca'], 0, 0, 8, 2, maps(c['ca'], tous)),
        dc(-2, c['nb'], 0, 8, 8, 2, maps(c['nb'], tous)),
        dc(-3, c['panier'], 0, 16, 8, 2, maps(c['panier'], tous)),
        dc(-4, c['mois'], 2, 0, 14, 6, maps(c['mois'], tous)),
        dc(-5, c['categorie'], 2, 14, 10, 6, maps(c['categorie'], ["p_etat", "p_ville"]), croise("p_cat", "CATEGORY", "Catégorie") if etat >= 2 else {}),
        dc(-6, c['etats'], 8, 0, 12, 7, maps(c['etats'], ["p_cat", "p_ville"]), croise("p_etat", "STATE", "État")),
        dc(-7, c['produits'], 8, 12, 12, 7, maps(c['produits'], tous), vs_produits),
    ]
    T1, T2 = -11, -12
    pp = ["q_produit", "q_etat"]
    d2 = []
    if etat >= 5:
        d2.append(virtuel(-1, 0, 0, 8, 1, "link", {"link": {"entity": {"id": ids['d1'], "model": "dashboard",
                                                                        "name": "Pilotage commercial"}}}, T1))
    titre = virtuel(-2, 1, 0, 24, 1, "heading", {"text": "{{produit}}", "dashcard.background": False}, T1)
    titre["parameter_mappings"] = [{"parameter_id": "q_produit", "card_id": None, "target": ["text-tag", "produit"]}]
    d2 += [
        titre,
        dc(-3, c['f_ca'], 2, 0, 6, 3, maps(c['f_ca'], pp), tab=T1),
        dc(-4, c['f_nb'], 2, 6, 6, 3, maps(c['f_nb'], pp), tab=T1),
        dc(-5, c['f_qte'], 2, 12, 6, 3, maps(c['f_qte'], pp), tab=T1),
        dc(-6, c['f_note'], 2, 18, 6, 3, maps_avis(c['f_note']), tab=T1),
        dc(-7, c['f_mois'], 5, 0, 24, 6, maps(c['f_mois'], pp), tab=T1),
        dc(-8, c['f_avis'], 0, 0, 24, 9, maps_avis(c['f_avis']), tab=T2),
    ]
    return d1, d2, [{"id": T1, "name": "Ventes"}, {"id": T2, "name": "Avis"}]


# noms de colonnes de la base d'exemple (anglais) -> français (display_name), comme 082
NOMS_CHAMPS = {U_CITY: "Ville", U_STATE: "État", U_SOURCE: "Source", U_NAME: "Nom", P_TITLE: "Titre", P_CATEGORY: "Catégorie",
               P_VENDOR: "Fournisseur", P_PRICE: "Prix", P_RATING: "Note",
               O_PRODUCT: "Produit", O_USER: "Client", O_QTY: "Quantité", O_CREATED: "Date de commande",
               O_SUBTOTAL: "Sous-total", O_TOTAL: "Total", 6: "Taxe", 3: "Remise", R_PRODUCT: "Produit", R_REVIEWER: "Auteur", R_RATING: "Note",
               R_BODY: "Avis", R_CREATED: "Date de l'avis"}


FORMAT_FR = {"value": {"type/Number": {"number_separators": ", "},
                       "type/Temporal": {"date_style": "D MMMM, YYYY", "date_abbreviate": False, "time_style": "HH:mm"}}}


def remettre(ids, etat):
    api('PUT', '/setting/custom-formatting', FORMAT_FR)
    for f, nom in NOMS_CHAMPS.items():
        api('PUT', f'/field/{f}', {"display_name": nom})
    # site-url factice (configurer_metabase.py) : destinations « tableau de bord » en lien absolu vers ce domaine (PIÈGES v63)
    api('PUT', '/setting/site-url', {"value": base})
    d1, d2, tabs = disposition(ids, etat)
    p1 = [dict(p) for p in D1_PARAMS]
    if etat >= 3:
        p1[2]["filteringParameters"] = ["p_etat"]
    # Fiche produit d'abord (les liens de d1 la visent)
    api('PUT', f"/dashboard/{ids['d2']}", {"name": "Fiche produit", "parameters": D2_PARAMS, "tabs": tabs, "dashcards": d2,
                                           "collection_id": ids['coll'], "width": "full", "auto_apply_filters": True,
                                           "description": None})
    api('PUT', f"/dashboard/{ids['d1']}", {"name": "Pilotage commercial", "parameters": p1, "dashcards": d1,
                                           "collection_id": ids['coll'], "width": "full", "auto_apply_filters": True,
                                           "description": "Vue d'ensemble des ventes des 12 derniers mois"})


etat = 0
if '--etat' in sys.argv:
    etat = int(sys.argv[sys.argv.index('--etat') + 1])

if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for k, v in CARTES.items():   # définitions des questions (au cas où une prise les aurait modifiées)
        api('PUT', f"/card/{ids['cartes'][k]}", {x: v[x] for x in ('name', 'display', 'dataset_query', 'visualization_settings')})
    remettre(ids, etat)
    print('reset ok', ids['d1'], ids['d2'], 'etat', etat)
    sys.exit()

ids = {'cartes': {}}
ids['coll'] = api('POST', '/collection', {"name": "Équipe commerciale", "color": "#509EE3"})['id']
for k, v in CARTES.items():
    ids['cartes'][k] = api('POST', '/card', {**v, "collection_id": ids['coll']})['id']
ids['d2'] = api('POST', '/dashboard', {"name": "Fiche produit", "collection_id": ids['coll']})['id']
ids['d1'] = api('POST', '/dashboard', {"name": "Pilotage commercial", "collection_id": ids['coll']})['id']
json.dump(ids, open(ids_path, 'w'), indent=1)
remettre(ids, etat)
api('POST', '/search/force-reindex')
print('ok', json.dumps(ids))
