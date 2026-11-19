#!/usr/bin/env python3
"""Données propres à « How do charts mislead? Data visualization pitfalls and Simpson's Paradox » (031).

L'original n'est pas une démo d'interface : c'est un montage (face cam en vignette, graphiques animés au style Metabase,
titres de section, diapositives récapitulatives, panneaux « Confounder / Mediator »). On recrée ici CHAQUE graphique
dans Metabase en français (questions SQL à données littérales, chiffres de l'original, euros), et chaque état
de l'animation devient une PAGE PUBLIQUE (tableau de bord sans interface) affichée par une coupe à l'instant d'origine :
  - changement d'échelle de l'original      -> même question, réglage d'axe différent (« Détacher de zéro », plage) ;
  - titre de section qui apparaît           -> même page + carte de texte d'en-tête remplie (sinon vide : même mise en page) ;
  - diapositive récapitulative à 3 cartes   -> tableau de bord de 3 cartes de texte ; la carte « en évidence » garde
                                               son fond, les autres l'ont retiré (dashcard.background = false) ;
  - panneaux « Confounder / Mediator »      -> tableau de bord construit en 5 étapes (cartes vides remplies une à une).

  python3 preparer_donnees.py            # création (une fois, sur un Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset    # avant chaque prise : vérifie que tout existe (le scénario ne modifie rien)
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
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
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:400]}')


if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    for k, d in ids['pages'].items():
        assert api('GET', f"/dashboard/{d['id']}").get('public_uuid'), k
    print('reset ok (rien à remettre à zéro :', len(ids['pages']), 'pages publiques présentes)'); sys.exit()

# --- création rejouable : on supprime d'abord ce qu'une création précédente a laissé
if os.path.exists(ids_path):
    old = json.load(open(ids_path))
    for d in old['pages'].values():
        api('DELETE', f"/dashboard/{d['id']}")
    for i in old['cartes'].values():
        api('DELETE', f'/card/{i}')

# --- format français des nombres pour toute l'instance : « 2 400 », « 3,1 »
api('PUT', '/setting/custom-formatting', {"value": {"type/Number": {"number_separators": ", "}}})

BLEU, VIOLET, VERT = '#509EE3', '#7172AD', '#88BF4D'


def sql_litteral(cols, rows):
    """SELECT … UNION ALL … dans l'ordre des lignes (colonne d'ordre masquée)."""
    def v(x):
        if x is None: return 'NULL'
        return "'" + x.replace("'", "''") + "'" if isinstance(x, str) else repr(x)
    corps = " UNION ALL ".join(f"SELECT {i} AS o, " + ", ".join(f'{v(x)} AS "{c}"' for x, c in zip(r, cols))
                               for i, r in enumerate(rows))
    return 'SELECT ' + ', '.join(f'"{c}"' for c in cols) + f' FROM ({corps}) t ORDER BY o'


def carte(nom, display, cols, rows, viz):
    viz = dict({"graph.x_axis.labels_enabled": False, "graph.y_axis.labels_enabled": False, "version": 2}, **viz)
    return api('POST', '/card', {"name": nom, "display": display, "visualization_settings": viz, "collection_id": None,
                                 "dataset_query": {"database": 1, "type": "native", "native": {"query": sql_litteral(cols, rows)}}})['id']


def fmt(**cols):
    """column_settings : fmt(**{"Dépenses": {"suffix": " k€"}})"""
    return {f'["name","{c}"]': s for c, s in cols.items()}


def serie(**s):
    return {"series_settings": s}


C = {}
# ---------------- 1-2 : graphiques en courbes à double axe ----------------
MOIS6 = ["Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin"]
DEP = [40, 55, 62, 78, 91, 110]
INS = [1200, 1450, 1615, 1885, 2055, 2300]
D, I = "Dépenses marketing (k€)", "Inscriptions"
G1 = {"graph.dimensions": ["Mois"], "graph.metrics": [D, I], "graph.y_axis.auto_split": True,
      "series_settings": {D: {"axis": "left", "color": BLEU, "title": "Dépenses marketing (k€) — axe de gauche"},
                          I: {"axis": "right", "color": VIOLET, "title": "Inscriptions — axe de droite"}},
      "column_settings": fmt(**{D: {"suffix": " k€"}})}
ROWS1 = list(zip(MOIS6, DEP, INS))
C['g1'] = carte("Dépenses marketing et inscriptions", "line", ["Mois", D, I], ROWS1, dict(G1, **{"graph.y_axis.unpin_from_zero": True}))
C['g1_zero'] = carte("Dépenses marketing et inscriptions", "line", ["Mois", D, I], ROWS1, G1)
G1b = json.loads(json.dumps(G1)); G1b['series_settings'][D]['display'] = 'bar'; G1b['series_settings'][I]['display'] = 'line'
C['g1b'] = carte("Dépenses marketing et inscriptions", "combo", ["Mois", D, I], ROWS1, G1b)

TRIM = ["T1", "T2", "T3", "T4"]
CA, ATT = "Chiffre d'affaires (M€)", "Taux d'attrition (%)"
ROWS2 = list(zip(TRIM, [2.1, 2.6, 3.0, 3.4], [6.8, 6.2, 5.5, 4.9]))
G2 = {"graph.dimensions": ["Trimestre"], "graph.metrics": [CA, ATT], "graph.y_axis.auto_split": True,
      "series_settings": {CA: {"axis": "left", "color": BLEU, "title": "Chiffre d'affaires (M€) — axe de gauche"},
                          ATT: {"axis": "right", "color": VIOLET, "title": "Taux d'attrition (%) — axe de droite"}},
      "column_settings": fmt(**{CA: {"suffix": " M€"}, ATT: {"suffix": " %"}})}
C['g2'] = carte("Chiffre d'affaires et attrition", "line", ["Trimestre", CA, ATT], ROWS2, dict(G2, **{"graph.y_axis.unpin_from_zero": True}))
C['g2_axes'] = carte("Chiffre d'affaires et attrition", "line", ["Trimestre", CA, ATT], ROWS2,
                     dict(G2, **{"graph.y_axis.auto_range": False, "graph.y_axis.min": 0, "graph.y_axis.max": 15}))
C['g2_ca'] = carte("Chiffre d'affaires (M€)", "line", ["Trimestre", CA], [r[:2] for r in ROWS2],
                   {"graph.dimensions": ["Trimestre"], "graph.metrics": [CA], "graph.y_axis.unpin_from_zero": True,
                    "series_settings": {CA: {"color": BLEU}}, "column_settings": fmt(**{CA: {"suffix": " M€"}})})
C['g2_att'] = carte("Taux d'attrition (%)", "line", ["Trimestre", ATT], [(r[0], r[2]) for r in ROWS2],
                    {"graph.dimensions": ["Trimestre"], "graph.metrics": [ATT], "graph.y_axis.unpin_from_zero": True,
                     "series_settings": {ATT: {"color": VIOLET}}, "column_settings": fmt(**{ATT: {"suffix": " %"}})})

# ---------------- 3-4 : les pièges des graphiques en barres ----------------
T = "Taux de conversion (%)"
ROWS3 = list(zip(["Gratuit", "Essentiel", "Pro", "Entreprise"], [3.1, 3.4, 3.6, 3.9]))
G3 = {"graph.dimensions": ["Formule"], "graph.metrics": [T], "series_settings": {T: {"color": BLEU}},
      "column_settings": fmt(**{T: {"suffix": " %"}})}
C['g3'] = carte("Taux de conversion par formule", "bar", ["Formule", T], ROWS3,
                dict(G3, **{"graph.y_axis.auto_range": False, "graph.y_axis.min": 3.0, "graph.y_axis.max": 4.0}))
C['g3_zero'] = carte("Taux de conversion par formule", "bar", ["Formule", T], ROWS3, dict(G3, **{"graph.show_values": True}))
MOIS12 = ["Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin", "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."]
CAM = "Chiffre d'affaires mensuel (M€)"
ROWS4 = list(zip(MOIS12, [5.1, 5.4, 5.3, 5.8, 6.0, 6.3, 6.2, 6.7, 7.0, 7.2, 7.6, 7.9]))
G4 = {"graph.dimensions": ["Mois"], "graph.metrics": [CAM], "series_settings": {CAM: {"color": BLEU}},
      "column_settings": fmt(**{CAM: {"suffix": " M€"}})}
C['g4'] = carte("Chiffre d'affaires mensuel", "line", ["Mois", CAM], ROWS4, dict(G4, **{"graph.y_axis.unpin_from_zero": True}))
C['g4_zero'] = carte("Chiffre d'affaires mensuel", "line", ["Mois", CAM], ROWS4, G4)

O, R, P = "Organique", "Parrainage", "Payant"
ROWS5 = list(zip(["Janv.", "Févr.", "Mars", "Avr."], [900, 1100, 750, 1300], [300, 250, 500, 200], [400, 420, 410, 405]))
COUL5 = {O: {"color": VIOLET}, R: {"color": VERT}, P: {"color": BLEU}}
AXE5 = {"graph.y_axis.auto_range": False, "graph.y_axis.min": 0, "graph.y_axis.max": 2000}
C['g5'] = carte("Inscriptions par mois et par origine", "bar", ["Mois", O, R, P], ROWS5,
                dict(AXE5, **{"graph.dimensions": ["Mois"], "graph.metrics": [O, R, P], "stackable.stack_type": "stacked",
                              "series_settings": COUL5}))
C['g5b'] = carte("Inscriptions payantes par mois", "bar", ["Mois", P], [(r[0], r[3]) for r in ROWS5],
                 dict(AXE5, **{"graph.dimensions": ["Mois"], "graph.metrics": [P], "graph.show_values": True,
                               "series_settings": {P: {"color": BLEU}}}))
C['g6'] = carte("Inscriptions par mois et par origine", "line", ["Mois", O, R, P], ROWS5,
                {"graph.dimensions": ["Mois"], "graph.metrics": [O, R, P], "series_settings": COUL5, "graph.y_axis.auto_split": False})
AVRIL = [(O, 1300), (P, 405), (R, 200)]   # ordre décroissant = ordre de rendu (sinon la mise en évidence vise une autre part)
C['g6_avril'] = carte("Avril", "pie", ["Origine", "Inscriptions"], AVRIL,
                      {"pie.dimension": "Origine", "pie.metric": "Inscriptions", "pie.show_total": False,
                       "pie.percent_visibility": "inside", "pie.show_legend": True,
                       "pie.rows": [{"key": k, "name": k, "originalName": k, "color": COUL5[k]["color"], "enabled": True,
                                     "hidden": False, "isOther": False, "defaultColor": False} for k, _ in AVRIL]})

# ---------------- 5-6 : creuser les données ----------------
RA, RB = "Région A", "Région B"
C['g7'] = carte("Chiffre d'affaires moyen par compte", "bar", ["Région", RA, RB], [(RA, 100, None), (RB, None, 100)],
                {"graph.dimensions": ["Région"], "graph.metrics": [RA, RB], "stackable.stack_type": "stacked",
                 "graph.show_values": True, "graph.show_stack_values": "total",
                 "series_settings": {RA: {"color": BLEU}, RB: {"color": VIOLET}},
                 "column_settings": fmt(**{RA: {"suffix": " k€"}, RB: {"suffix": " k€"}}),
                 "graph.y_axis.auto_range": False, "graph.y_axis.min": 0, "graph.y_axis.max": 440})
COMPTES = [(f"A{i + 1}", v, None) for i, v in enumerate([95, 102, 98, 105, 100])] + \
          [(f"B{i + 1}", None, v) for i, v in enumerate([20, 25, 30, 25, 400])]
C['g7b'] = carte("Chiffre d'affaires par compte", "bar", ["Compte", RA, RB], COMPTES,
                 {"graph.dimensions": ["Compte"], "graph.metrics": [RA, RB], "stackable.stack_type": "stacked",
                  "graph.show_values": True, "graph.show_stack_values": "total",
                  "series_settings": {RA: {"color": BLEU}, RB: {"color": VIOLET}},
                  "column_settings": fmt(**{RA: {"suffix": " k€"}, RB: {"suffix": " k€"}}),
                  "graph.y_axis.auto_range": False, "graph.y_axis.min": 0, "graph.y_axis.max": 440})
CRA, CRB = "Création A", "Création B"
TX = "Taux de conversion (%)"
G8 = {"graph.metrics": [TX], "graph.show_values": True, "series_settings": {CRA: {"color": BLEU}, CRB: {"color": VIOLET}},
      "column_settings": fmt(**{TX: {"suffix": " %", "decimals": 1}}),
      "graph.y_axis.auto_range": False, "graph.y_axis.min": 0, "graph.y_axis.max": 25,
      "graph.tooltip_columns": ['["name","Conversions"]', '["name","Impressions"]']}
COLS8 = ["Trafic", "Création", TX, "Conversions", "Impressions"]
C['g8'] = carte("Taux de conversion des deux créations publicitaires", "bar", COLS8,
                [("Tout le trafic", CRA, 18.1, 85, 470), ("Tout le trafic", CRB, 14.7, 88, 600)],
                dict(G8, **{"graph.dimensions": ["Trafic", "Création"]}))
PAR_APPAREIL = [("Mobile", CRA, 20.0, 76, 380), ("Mobile", CRB, 22.0, 33, 150),
                ("Ordinateur", CRA, 10.0, 9, 90), ("Ordinateur", CRB, 12.2, 55, 450)]
C['g8b'] = carte("Taux de conversion par appareil", "bar", COLS8, PAR_APPAREIL, dict(G8, **{"graph.dimensions": ["Trafic", "Création"]}))
PM = "Part du mobile (%)"
C['g9_part'] = carte("Part du mobile dans les impressions", "row", ["Création", PM], [(CRA, 81), (CRB, 25)],
                     {"graph.dimensions": ["Création"], "graph.metrics": [PM], "graph.show_values": True,
                      "series_settings": {PM: {"color": BLEU}}, "column_settings": fmt(**{PM: {"suffix": " %"}}),
                      "graph.x_axis.auto_range": False, "graph.y_axis.auto_range": False, "graph.y_axis.min": 0, "graph.y_axis.max": 100})


# ---------------- pages publiques ----------------
def texte(md, col, row, sx, sy, fond=True):
    return {"virtual": "text", "text": md, "col": col, "row": row, "size_x": sx, "size_y": sy, "fond": fond}


def page(nom, elements):
    """elements : (clé de carte, col, row, size_x, size_y) ou texte(...)"""
    d = api('POST', '/dashboard', {"name": nom, "collection_id": None})
    dcs = []
    for i, e in enumerate(elements):
        if isinstance(e, dict):
            vs = {"virtual_card": {"name": None, "display": "text", "visualization_settings": {}, "dataset_query": {}, "archived": False},
                  "text": e["text"]}
            if not e["fond"]:
                vs["dashcard.background"] = False
            dcs.append({"id": -(i + 1), "card_id": None, "col": e["col"], "row": e["row"], "size_x": e["size_x"],
                        "size_y": e["size_y"], "visualization_settings": vs})
        else:
            dcs.append({"id": -(i + 1), "card_id": C[e[0]], "col": e[1], "row": e[2], "size_x": e[3], "size_y": e[4],
                        "visualization_settings": {}})
    d = api('PUT', f"/dashboard/{d['id']}", {"width": "full", "dashcards": dcs})
    uuid = api('POST', f"/dashboard/{d['id']}/public_link")['uuid']
    return {"id": d['id'], "uuid": uuid}


VIDE = "&nbsp;"
TITRES = {
    1: "# Causalité implicite\nDeux courbes, deux échelles… et une relation qui n'existe pas",
    2: "# Croisements trompeurs\nQuand deux courbes partagent un graphique mais pas une échelle, leurs croisements mentent",
    3: "# L'axe Y tronqué\nUne base tronquée transforme un écart de 0,8 point en écart de 1 à 9",
    4: "# Bases décalées\nLes segments empilés ne partent pas de la même base : impossible de les comparer",
    5: "# Même moyenne, autre histoire\nDes moyennes égales peuvent cacher des répartitions très différentes",
    6: "# Le gagnant global perd dans chaque segment\nParadoxe de Simpson : c'est la répartition du trafic, pas la performance, qui fait le total",
}
H = 2  # hauteur de la carte d'en-tête (rangées)


def graphique(nom, cle, titre=None):
    return page(nom, [texte(TITRES[titre] if titre else VIDE, 0, 0, 24, H, fond=False), (cle, 0, H, 24, 11)])


RECAP = [
    "### 1–2 · Graphiques en courbes à double axe\n**1 · Causalité implicite** — deux axes réglés pour que deux courbes sans lien avancent ensemble  \n"
    "**2 · Croisements trompeurs** — un croisement qui a l'air d'un événement, mais qui ne tient qu'à l'échelle des axes",
    "### 3–4 · Les pièges des graphiques en barres\n**3 · L'axe Y tronqué** — une base tronquée fait paraître décisif un petit écart  \n"
    "**4 · Bases décalées** — des segments empilés sans base commune ne se comparent pas",
    "### 5–6 · Creuser les données\n**5 · Même moyenne, autre histoire** — des moyennes égales qui cachent des répartitions très différentes  \n"
    "**6 · Paradoxe de Simpson** — le gagnant global perd dans chaque segment",
]


def recap(nom, actif=None):
    """carte active (ou toutes, sans actif) : fond blanc, texte normal ; cartes inactives : sans fond, en citation
    (texte gris de Metabase), comme les cartes estompées de l'original"""
    def md(i):
        if actif is None or actif == i: return RECAP[i]
        return "\n".join("> " + l for l in RECAP[i].split("\n"))
    return page(nom, [texte("# Comment les graphiques nous trompent", 2, 0, 20, 2, fond=False)] +
                [texte(md(i), 2, 2 + 3 * i + (1 if i else 0), 20, 3, fond=(actif is None or actif == i)) for i in range(3)])


pages = {}
pages['recap'] = recap("Récapitulatif")
pages['recap2'] = recap("Récapitulatif (barres)", 1)
pages['recap3'] = recap("Récapitulatif (données)", 2)
for k, cle, titre in [('g1', 'g1', None), ('g1_zero', 'g1_zero', None), ('g1_zero_t', 'g1_zero', 1), ('g1b', 'g1b', None),
                      ('g2', 'g2', None), ('g2_axes', 'g2_axes', None), ('g2_axes_t', 'g2_axes', 2),
                      ('g3', 'g3', None), ('g3_zero', 'g3_zero', None), ('g3_zero_t', 'g3_zero', 3),
                      ('g4', 'g4', None), ('g4_zero', 'g4_zero', None),
                      ('g5', 'g5', None), ('g5b', 'g5b', None), ('g5b_t', 'g5b', 4),
                      ('g7', 'g7', None), ('g7b', 'g7b', None), ('g7b_t', 'g7b', 5),
                      ('g8', 'g8', None), ('g8b', 'g8b', None), ('g8b_t', 'g8b', 6)]:
    pages[k] = graphique(k, cle, titre)
pages['g2b_t'] = page('g2b_t', [texte(TITRES[2], 0, 0, 24, H, fond=False), ('g2_ca', 0, H, 24, 6), ('g2_att', 0, H + 6, 24, 5)])
pages['g6_t'] = page('g6_t', [texte(TITRES[4], 0, 0, 24, H, fond=False), ('g6', 0, H, 15, 11), ('g6_avril', 15, H, 9, 11)])
pages['vide'] = page('vide', [texte(VIDE, 0, 0, 24, H, fond=False)])

# « Facteur de confusion ou médiateur ? » : construit en 5 étapes, cartes vides remplies une à une (mise en page fixe)
CONF = "### FACTEUR DE CONFUSION\nPart du mobile, **fixée par le serveur publicitaire**"
MED = "### MÉDIATEUR\n*Avant le début du test, rien ne distingue les deux créations.*"
MED2 = "### MÉDIATEUR\nPart du mobile, **créée par la création A**"
BG = "## B gagne\nComparez au sein de chaque appareil"
AG = "## A gagne\nLisez le total"
T9 = "# Facteur de confusion ou médiateur ?"


def g9(gauche, b_gagne, droite, a_gagne, med=MED):
    el = [texte(T9, 0, 0, 24, 2, fond=False)]
    el.append(texte(CONF if gauche is not None else VIDE, 0, 2, 12, 2, fond=gauche is not None))
    el.append(texte(med if droite is not None else VIDE, 12, 2, 12, 2, fond=droite is not None))
    el += [('g9_part', 0, 4, 12, 3), ('g8b', 0, 7, 12, 5)] if gauche else [texte(VIDE, 0, 4, 12, 8, fond=False)]
    el += [('g9_part', 12, 4, 12, 3), ('g8', 12, 7, 12, 5)] if droite else [texte(VIDE, 12, 4, 12, 8, fond=False)]
    el.append(texte(BG if b_gagne else VIDE, 0, 12, 12, 2, fond=False))
    el.append(texte(AG if a_gagne else VIDE, 12, 12, 12, 2, fond=False))
    return el


pages['g9_1'] = page('g9_1', g9(None, False, None, False))
pages['g9_2'] = page('g9_2', g9(True, False, False, False))
pages['g9_3'] = page('g9_3', g9(True, True, False, False))
pages['g9_4'] = page('g9_4', g9(True, True, True, False, MED2))
pages['g9_5'] = page('g9_5', g9(True, True, True, True, MED2))
json.dump({"cartes": C, "pages": pages}, open(ids_path, 'w'), ensure_ascii=False, indent=1)
print('ok :', len(C), 'cartes,', len(pages), 'pages publiques ->', ids_path)
