#!/usr/bin/env python3
"""Données propres à « How to choose the best chart for your data » (006).

L'original n'est pas une démo d'interface : c'est un montage de graphiques Metabase isolés (données inventées),
de face cam et de diapositives. On recrée ici CHAQUE graphique dans Metabase en français (questions SQL à données
littérales sur la base d'exemple, ou questions d'exemple traduites) et on les publie en tableaux de bord PUBLICS
(une page par graphique, sans interface), plus :
  - « intro » : les deux graphiques incrustés dans l'introduction (barres, anneau) ;
  - « synthese » : « Quel graphique choisir ? », un onglet par famille (Comparaison, Composition, Analyse par étapes,
    Relation) — il remplace la face cam, les diapositives bleues et l'aide-mémoire.

  python3 preparer_donnees.py            # création (une fois, sur un Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset    # avant chaque prise : vérifie que tout existe (le scénario ne modifie rien)
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, sys, random, urllib.request, urllib.error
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
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:400]}')


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for k, d in ids['pages'].items():
        assert api('GET', f"/dashboard/{d['id']}").get('public_uuid'), k
    print('reset ok (rien à remettre à zéro :', len(ids['pages']), 'pages publiques présentes)'); sys.exit()

# --- création rejouable : on supprime d'abord ce qu'une création précédente a laissé (sauf les questions d'exemple)
if os.path.exists(ids_path):
    old = json.load(open(ids_path))
    for d in old['pages'].values():
        api('DELETE', f"/dashboard/{d['id']}")
    for k, i in old['cartes'].items():
        if not k.startswith('ex_'):
            api('DELETE', f'/card/{i}')

# --- format français des nombres pour toute l'instance : « 3 153 », « 62,1 »
api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "}}})

VERT, VIOLET, BLEU, JAUNE, ORANGE, TURQUOISE, ROUGE = '#88BF4D', '#A989C5', '#509EE3', '#F9CF48', '#F2A86F', '#98D9D9', '#EF8C8C'


def sql_litteral(cols, rows):
    """SELECT … UNION ALL … dans l'ordre des lignes (colonne d'ordre masquée)."""
    def v(x):
        return "'" + x.replace("'", "''") + "'" if isinstance(x, str) else repr(x)
    corps = " UNION ALL ".join(f"SELECT {i} AS o, " + ", ".join(f'{v(x)} AS "{c}"' for x, c in zip(r, cols))
                               for i, r in enumerate(rows))
    return 'SELECT ' + ', '.join(f'"{c}"' for c in cols) + f' FROM ({corps}) t ORDER BY o'


def carte(nom, display, cols, rows, viz=None):
    return api('POST', '/card', {"name": nom, "display": display, "visualization_settings": viz or {}, "collection_id": None,
                                 "dataset_query": {"database": 1, "type": "native", "native": {"query": sql_litteral(cols, rows)}}})['id']


def serie(*noms_couleurs):
    return {n: {"color": c} for n, c in noms_couleurs}


C = {}
# ---------------- Introduction (incrustations « Bar Chart » / « Pie Chart ») ----------------
JEUX = [("Jeu de données 1", 1179), ("Jeu de données 2", 876), ("Jeu de données 3", 536)]
C['intro_barres'] = carte("Graphique en barres", "bar", ["Jeu de données", "Valeur"], JEUX,
                          {"graph.dimensions": ["Jeu de données"], "graph.metrics": ["Valeur"], "graph.show_values": True,
                           "series_settings": serie(("Valeur", VERT)), "graph.x_axis.labels_enabled": False,
                           "graph.y_axis.labels_enabled": False})
C['intro_anneau'] = carte("Graphique en anneau", "pie", ["Jeu de données", "Valeur"], JEUX,
                          {"pie.dimension": "Jeu de données", "pie.metric": "Valeur", "pie.show_legend": True})

# ---------------- Comparaison ----------------
CAT = ["Électronique", "Électroménager", "Meubles", "Vêtements", "Livres"]
UNITES = [3153, 2526, 1840, 1436, 883]
C['barres'] = carte("Unités vendues par catégorie de produit", "bar", ["Catégorie", "Unités vendues"],
                    list(zip(CAT, UNITES)),
                    {"graph.dimensions": ["Catégorie"], "graph.metrics": ["Unités vendues"], "graph.show_values": True,
                     "series_settings": serie(("Unités vendues", VERT)), "graph.x_axis.labels_enabled": False})
BUDGET = [("R&D", 1367), ("Développement produit", 1108), ("Marketing", 942), ("Ventes", 872), ("Informatique", 718),
          ("Opérations", 648), ("Service client", 477), ("Finance", 466), ("Ressources humaines", 392), ("Achats", 308),
          ("Juridique", 276), ("Administration", 183)]
C['budget_v'] = carte("Budget par service", "bar", ["Service", "Budget (en milliers d'euros)"],
                      sorted(BUDGET, key=lambda r: r[0].lower().replace('é', 'e')),
                      {"graph.dimensions": ["Service"], "graph.metrics": ["Budget (en milliers d'euros)"],
                       "series_settings": serie(("Budget (en milliers d'euros)", VERT)),
                       "graph.x_axis.axis_enabled": "rotate-45", "graph.x_axis.labels_enabled": False,
                       "graph.y_axis.labels_enabled": False})
C['budget_h'] = carte("Budget par service", "row", ["Service", "Budget (en milliers d'euros)"], BUDGET,
                      {"graph.dimensions": ["Service"], "graph.metrics": ["Budget (en milliers d'euros)"],
                       "graph.show_values": True, "series_settings": serie(("Budget (en milliers d'euros)", VERT)),
                       "graph.y_axis.labels_enabled": False, "graph.max_categories_enabled": False})
MOIS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"]
CA24 = [34.6, 40.8, 47.5, 62.1, 49.3, 36.7, 30.9, 33.4, 46.2, 58.8, 71.1, 85.6]
CA23 = [27.0, 30.2, 33.4, 37.1, 41.3, 46.0, 50.8, 55.2, 60.1, 64.0, 68.0, 77.4]
Y_CA = "Chiffre d'affaires (en milliers d'euros)"
C['courbe'] = carte("Chiffre d'affaires mensuel", "line", ["Mois", "2024"], list(zip(MOIS, CA24)),
                    {"graph.dimensions": ["Mois"], "graph.metrics": ["2024"], "graph.show_values": True,
                     "series_settings": serie(("2024", VERT)), "graph.x_axis.labels_enabled": False,
                     "graph.y_axis.title_text": Y_CA})
C['courbe2'] = carte("Chiffre d'affaires mensuel", "line", ["Mois", "2024", "2023"], list(zip(MOIS, CA24, CA23)),
                     {"graph.dimensions": ["Mois"], "graph.metrics": ["2024", "2023"], "graph.show_values": True,
                      "series_settings": serie(("2024", VERT), ("2023", VIOLET)), "graph.x_axis.labels_enabled": False,
                      "graph.y_axis.title_text": Y_CA})
C['groupees'] = carte("Ventes trimestrielles 2024 (en milliers d'euros)", "bar", ["Trimestre", "Produit A", "Produit B"],
                      [("T1 2024", 95.4, 82.9), ("T2 2024", 113.7, 108.8), ("T3 2024", 88.8, 138.1), ("T4 2024", 166.9, 193.5)],
                      {"graph.dimensions": ["Trimestre"], "graph.metrics": ["Produit A", "Produit B"], "graph.show_values": True,
                       "series_settings": serie(("Produit A", VERT), ("Produit B", VIOLET)), "graph.x_axis.labels_enabled": False})
# trop de barres : commandes de la base d'exemple, par trimestre et par catégorie (comme l'original)
ORDERS, CREATED_AT, PRODUCT_ID, CATEGORY = 2, 13, 14, 18
C['cmd_trim'] = api('POST', '/card', {"name": "Commandes par trimestre et par catégorie", "display": "bar", "collection_id": None,
    "visualization_settings": {"graph.x_axis.labels_enabled": False},
    "dataset_query": {"database": 1, "type": "query", "query": {"source-table": ORDERS, "aggregation": [["count"]],
        "breakout": [["field", CREATED_AT, {"temporal-unit": "quarter"}], ["field", CATEGORY, {"source-field": PRODUCT_ID}]],
        "filter": ["between", ["field", CREATED_AT, None], "2025-07-01", "2027-12-31"]}}})['id']

# ---------------- Composition ----------------
# ordre décroissant = ordre de rendu de Metabase : sinon la mise en évidence au survol vise une autre part que celle du curseur
LEADS = [("Référencement naturel", 24.1), ("Trafic direct", 23.1), ("Campagnes e-mail", 20.2), ("Réseaux sociaux payants", 12.7),
         ("Réseaux sociaux", 11.3), ("Podcasts", 5.1), ("Publicités vidéo", 3.1), ("Recommandations", 0.4)]
COUL_LEADS = [BLEU, ROUGE, JAUNE, VIOLET, VERT, TURQUOISE, ORANGE, '#7172AD']


def pie_rows(rows, couleurs, cle=0):
    return [{"key": r[cle], "name": r[cle], "originalName": r[cle], "color": c, "enabled": True, "hidden": False,
             "isOther": False, "defaultColor": False} for r, c in zip(rows, couleurs)]


C['leads'] = carte("Origine des prospects (%)", "pie", ["Origine", "Part des prospects"], LEADS,
                   {"pie.dimension": "Origine", "pie.metric": "Part des prospects", "pie.rows": pie_rows(LEADS, COUL_LEADS),
                    "pie.show_total": False, "pie.percent_visibility": "inside", "pie.show_labels": False})
C['leads_sans'] = carte("Origine des prospects (%)", "pie", ["Origine", "Part des prospects"], LEADS,
                        {"pie.dimension": "Origine", "pie.metric": "Part des prospects", "pie.rows": pie_rows(LEADS, COUL_LEADS),
                         "pie.show_total": False, "pie.percent_visibility": "off", "pie.show_legend": True,
                         "pie.show_labels": False, "version": 2})  # sans "version": 2, Metabase 0.65 migre « off » en « inside »
TRAFIC1 = [("Réseaux sociaux", 334), ("Moteurs de recherche", 152), ("Autres sources", 100)]
TRAFIC2 = [("Réseaux sociaux", 205), ("Moteurs de recherche", 188), ("Autres sources", 176)]
C['anneau1'] = carte("Répartition des sources de trafic", "pie", ["Source", "Prospects"], TRAFIC1,
                     {"pie.dimension": "Source", "pie.metric": "Prospects", "pie.rows": pie_rows(TRAFIC1, [VERT, JAUNE, BLEU])})
C['anneau2'] = carte("Répartition des sources de trafic", "pie", ["Source", "Prospects"], TRAFIC2,
                     {"pie.dimension": "Source", "pie.metric": "Prospects", "pie.rows": pie_rows(TRAFIC2, [VIOLET, TURQUOISE, VERT])})
C['prospects_barres'] = carte("Prospects par source", "bar", ["Source", "Prospects"], TRAFIC2,
                              {"graph.dimensions": ["Source"], "graph.metrics": ["Prospects"], "graph.show_values": True,
                               "series_settings": serie(("Prospects", VIOLET)), "graph.x_axis.labels_enabled": False})
tot = sum(v for _, v in TRAFIC2)
C['prospects_table'] = carte("Prospects par source (tableau)", "table", ["Source", "Prospects", "Part du total"],
                             [(s, v, round(v / tot, 4)) for s, v in TRAFIC2],
                             {"column_settings": {'["name","Part du total"]': {"number_style": "percent", "decimals": 2}}})
ENLIGNE, MAGASIN = [2207, 758, 368, 215, 442], [946, 1768, 1472, 1221, 441]
C['empilees'] = carte("Unités vendues en ligne et en magasin", "bar", ["Catégorie", "En ligne", "En magasin"],
                      list(zip(CAT, ENLIGNE, MAGASIN)),
                      {"graph.dimensions": ["Catégorie"], "graph.metrics": ["En ligne", "En magasin"], "stackable.stack_type": "stacked",
                       "graph.show_values": True, "graph.show_stack_values": "all",
                       "series_settings": serie(("En ligne", BLEU), ("En magasin", JAUNE)),
                       "graph.x_axis.labels_enabled": False, "graph.y_axis.title_text": "Unités vendues"})

# ---------------- Analyse par étapes ----------------
C['entonnoir'] = carte("Du premier e-mail à l'achat", "funnel", ["Étape", "Utilisateurs"],
                       [("E-mail reçu", 4250), ("E-mail ouvert", 2851), ("Site visité", 1240), ("Produit ajouté au panier", 252),
                        ("Achat finalisé", 107)], {"funnel.dimension": "Étape", "funnel.metric": "Utilisateurs"})
FLUX = [("Visites du site", "Page d'inscription", 634), ("Visites du site", "Rebond", 411),
        ("Page d'inscription", "Inscription commencée", 482), ("Page d'inscription", "Inscription abandonnée", 152),
        ("Inscription commencée", "E-mail vérifié", 420), ("Inscription commencée", "Vérification ignorée", 62),
        ("E-mail vérifié", "Essai démarré", 301), ("E-mail vérifié", "Aucun essai", 119),
        ("Essai démarré", "Essai expiré", 244), ("Essai démarré", "Abonnement payant", 57)]
C['sankey'] = carte("Parcours d'inscription", "sankey", ["Origine", "Destination", "Visiteurs"], FLUX,
                    {"sankey.source": "Origine", "sankey.target": "Destination", "sankey.value": "Visiteurs"})

# ---------------- Relation (nuages de points, données générées de façon reproductible) ----------------
rnd = random.Random(6)
p1 = [(round(x, 1), round(max(5, 4.2 * x + 12 + rnd.gauss(0, 9)), 1)) for x in sorted(rnd.uniform(2, 38) for _ in range(21))]
p2 = [(round(x, 1), round(min(58, max(8, 0.85 * x + 14 + rnd.gauss(0, 5))), 1)) for x in sorted(rnd.uniform(2, 50) for _ in range(35))]
p2.append((39.0, 9.0))  # l'élève « hors norme »
p3 = [(rnd.randint(21, 64), round(rnd.uniform(72, 94), 1)) for _ in range(36)]


def nuage(nom, cx, cy, pts, coul):
    return carte(nom, "scatter", [cx, cy], pts, {"graph.dimensions": [cx], "graph.metrics": [cy],
                                                "series_settings": serie((cy, coul))})


C['nuage1'] = nuage("Chiffre d'affaires selon les dépenses marketing", "Dépenses marketing (k€)", "Chiffre d'affaires (k€)", p1, BLEU)
C['nuage2'] = nuage("Note à l'examen selon les heures de révision", "Heures de révision", "Note à l'examen", p2, ORANGE)
C['nuage3'] = nuage("Productivité selon l'âge des salariés", "Âge", "Score de productivité", p3, JAUNE)

# ---------------- questions d'exemple de Metabase (générique d'ouverture), traduites ----------------
EXEMPLES = {10: "Commandes par source et par trimestre", 24: "Commandes par catégorie de produit",
            14: "Sièges des abonnements dans le temps", 8: "Montant des commandes et remise accordée"}
for i, n in EXEMPLES.items():
    api('PUT', f'/card/{i}', {"name": n})
C.update({'ex_pivot': 10, 'ex_aires': 24, 'ex_cascade': 14, 'ex_bulles': 8})


# ---------------- pages publiques ----------------
def page(nom, cartes, tabs=None):
    """cartes : [(clé, col, row, size_x, size_y[, onglet])] ; tabs : noms d'onglets"""
    d = api('POST', '/dashboard', {"name": nom, "collection_id": None})
    body = {"width": "full", "dashcards": [
        dict({"id": -(i + 1), "card_id": C[c[0]], "col": c[1], "row": c[2], "size_x": c[3], "size_y": c[4],
              "visualization_settings": {}}, **({"dashboard_tab_id": -(c[5] + 1)} if tabs else {}))
        for i, c in enumerate(cartes)]}
    if tabs:
        body["tabs"] = [{"id": -(i + 1), "name": n} for i, n in enumerate(tabs)]
    d = api('PUT', f"/dashboard/{d['id']}", body)
    uuid = api('POST', f"/dashboard/{d['id']}/public_link")['uuid']
    full = api('GET', f"/dashboard/{d['id']}")
    return {"id": d['id'], "uuid": uuid, "tabs": {t['name']: t['id'] for t in full.get('tabs', [])}}


SEUL = (4, 0, 16, 12)   # rangées de ~62 px en pleine largeur : 12 rangées = 750 px, au-dessus du pied de page   # une carte au centre de la page
pages = {k: page(nom, [(k,) + SEUL]) for k, nom in [
    ('barres', 'Unités vendues'), ('budget_v', 'Budget (vertical)'), ('budget_h', 'Budget (horizontal)'),
    ('courbe', 'Chiffre d affaires 2024'), ('courbe2', 'Chiffre d affaires 2024-2023'), ('groupees', 'Ventes trimestrielles'),
    ('cmd_trim', 'Commandes par trimestre'), ('leads', 'Prospects'), ('leads_sans', 'Prospects sans étiquettes'),
    ('anneau1', 'Sources de trafic'), ('anneau2', 'Sources de trafic 2'), ('empilees', 'Unités empilées'),
    ('entonnoir', 'Entonnoir'), ('sankey', 'Sankey'), ('nuage1', 'Nuage 1'), ('nuage2', 'Nuage 2'), ('nuage3', 'Nuage 3'),
    ('ex_pivot', 'Exemple pivot'), ('ex_aires', 'Exemple aires'), ('ex_cascade', 'Exemple cascade'), ('ex_bulles', 'Exemple bulles')]}
pages['trio'] = page('Sources de trafic : anneau, barres, tableau',
                     [('anneau2', 1, 0, 10, 12), ('prospects_barres', 11, 0, 12, 6), ('prospects_table', 11, 6, 12, 6)])
pages['intro'] = page('Introduction', [('intro_barres', 1, 2, 11, 12), ('intro_anneau', 12, 2, 11, 12)])
ONGLETS = ["Comparaison", "Composition", "Analyse par étapes", "Relation"]
pages['synthese'] = page("Quel graphique choisir ?", [
    ('barres', 0, 0, 8, 5, 0), ('courbe', 0, 5, 8, 5, 0), ('budget_h', 8, 0, 8, 10, 0), ('groupees', 16, 0, 8, 10, 0),
    ('leads', 0, 0, 8, 10, 1), ('anneau1', 8, 0, 8, 10, 1), ('empilees', 16, 0, 8, 10, 1),
    ('entonnoir', 0, 0, 12, 10, 2), ('sankey', 12, 0, 12, 10, 2),
    ('nuage1', 0, 0, 8, 10, 3), ('nuage2', 8, 0, 8, 10, 3), ('nuage3', 16, 0, 8, 10, 3)], tabs=ONGLETS)
json.dump({"cartes": C, "pages": pages}, open(ids_path, 'w'), ensure_ascii=False, indent=1)
print('ok :', len(C), 'cartes,', len(pages), 'pages publiques ->', ids_path)
