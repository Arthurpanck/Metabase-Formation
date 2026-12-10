#!/usr/bin/env python3
"""Source unique du texte de « Répartition et total sur un même graphique, sans SQL ».

Écrit storyboard.json (phrases : id, partie, t, fin, texte_fr, texte_en d'intention avec les libellés anglais
officiels, pour glossaire.py), script_fr.json (répliques {id, t, texte[, texte_oral]}) et sous_titres_fr.json (blocs
d'au plus deux lignes, recalés sur la réplique).

Pas encore de voix : le tempo est ESTIMÉ (débit de Clémence mesuré sur `filtres-tableau-section-question` :
≈ 16,5 caractères/s ; on prend 15 pour garder de la marge) et chaque phrase dure au moins le temps de ses gestes
(`min`). Quand la voix existera : `voix_temps.py plan` (repris de filtres-tableau-section-question) recale tout.
  python3 ecrire_script.py
"""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
DEBIT = 15.0          # caractères par seconde (estimation prudente)
ECART, ECART_PARTIE = 0.5, 1.0
# répliques dont l'action est en bas de l'écran (nom de l'expression, « Terminé », popover de série) : sous-titres en haut
HAUT = {27, 28, 29, 32, 33}

# (id, partie, min_gestes_s, texte_fr, texte_en_intention, texte_oral|None)
P = [
    # 0. Le besoin
    (1, 0, 5, "Sur ce tableau de bord, le chiffre d'affaires de chaque mois, réparti par catégorie de produit.",
     "On this dashboard, monthly revenue broken out by product category.", None),
    (2, 0, 4, "À côté, le nombre de clients du mois, toutes catégories confondues.",
     "Next to it, the number of customers each month, all categories together.", None),
    (3, 0, 6, "J'aimerais les réunir : la répartition en barres empilées, et par-dessus, les clients en courbe, sur leur propre axe.",
     "I want both on one chart: stacked bars for the breakdown, and customers as a line on their own axis.", None),
    (4, 0, 5, "Mais dans l'éditeur de requête, ce graphique ne se fait pas directement. Voyons pourquoi.",
     "But the query builder can't make this chart directly. Let's see why.", None),
    # 1. Pourquoi ça bloque
    (5, 1, 6, "Dans l'« Éditeur », la question fait la somme du total, regroupée par mois et par catégorie.",
     "In the Editor, the question sums the total, grouped by month and by category.", None),
    (6, 1, 7, "J'ajoute le nombre de clients : le nombre de valeurs distinctes de « Client ».",
     "I add the number of customers: Number of distinct values of Client.", None),
    (7, 1, 6, "Mais un seul regroupement vaut pour toutes les métriques : les clients seraient comptés, eux aussi, par catégorie.",
     "But one grouping applies to all metrics: customers would also be counted per category.", None),
    (8, 1, 5, "Et un client qui achète dans deux catégories compterait deux fois : additionner ne redonne pas le total.",
     "A customer buying in two categories would count twice: adding up doesn't give the total.", None),
    (9, 1, 5, "D'ailleurs, à l'affichage, Metabase ne trace même pas cette deuxième métrique.",
     "In fact, when we visualize, Metabase doesn't even plot the second metric.", None),
    (10, 1, 7, "En SQL, on s'en sort avec une astuce : deux requêtes réunies, le total glissé comme une fausse catégorie. Voici deux façons de s'en passer.",
     "In SQL there is a trick: a union of two queries, the total as a fake category. Here are two ways without it.", None),
    # 2. Méthode 1 : combiner deux questions sur le tableau de bord
    (11, 2, 5, "Première façon, sur le tableau de bord : on garde les deux questions telles quelles, et on les combine.",
     "First way, on the dashboard: keep both questions as they are, and combine them.", None),
    (12, 2, 6, "En mode édition, je survole le graphique du chiffre d'affaires, et je clique sur « Visualiser autrement ».",
     "In edit mode, I hover over the revenue chart and click Visualize another way.", None),
    (13, 2, 8, "Dans « Ajouter plus de données », je cherche la question « Clients par mois », et je l'ajoute.",
     "In Add more data, I search for the question Clients par mois and add it.", None),
    (14, 2, 6, "Metabase aligne les deux questions sur le mois. Mais pour l'instant, les clients s'empilent sur le chiffre d'affaires.",
     "Metabase lines both questions up on the month. But for now, customers are stacked on top of revenue.", None),
    (15, 2, 7, "Plutôt que le type « Combiné », qui choisirait seul la série en courbe, j'ouvre les « Paramètres » : chaque série a ses réglages.",
     "Rather than the Combo type, which picks the line series itself, I open Settings: each series has its own settings.", None),
    (16, 2, 10, "Pour les clients : une couleur sombre, « Type d'affichage » en courbe, en pointillés, et l'axe des ordonnées à droite.",
     "For customers: a dark color, Display type line, dashed, and the y-axis on the right.", None),
    (17, 2, 5, "Les barres restent empilées par catégorie, et la courbe a sa propre échelle, à droite.",
     "The bars stay stacked by category, and the line has its own scale on the right.", None),
    (18, 2, 12, "Les séries portent le nom de la question : je les raccourcis.",
     "Series are named after the question: I shorten them.", None),
    (19, 2, 9, "Onglet « Axes » : je nomme l'axe de gauche, chiffre d'affaires, et celui de droite, nombre de clients.",
     "Axes tab: I label the left axis revenue and the right axis number of customers.", None),
    (20, 2, 9, "Un titre clair pour le graphique, puis « Sauvegarder », et j'enregistre le tableau de bord.",
     "A clear title for the chart, then Save, and I save the dashboard.", None),
    (21, 2, 5, "Et voilà : la répartition et le total sur un même graphique, sans une ligne de SQL.",
     "And there it is: the breakdown and the total on one chart, without a line of SQL.", None),
    (22, 2, 6, "En décembre par exemple, l'infobulle donne le chiffre d'affaires des quatre catégories, et les 360 clients du mois.",
     "In December for example, the tooltip shows revenue for the four categories, and the month's 360 customers.", None),
    (23, 2, 6, "Une condition : les deux questions doivent être regroupées sur la même période, ici le mois. Sinon, le graphique est faux.",
     "One condition: both questions must be grouped by the same period, here the month. Otherwise the chart is wrong.", None),
    (24, 2, 5, "Et un filtre du tableau de bord se relie à chacune des deux questions.",
     "And a dashboard filter has to be connected to each of the two questions.", None),
    # 3. Méthode 2 : une seule question
    (25, 3, 7, "Deuxième façon, si le graphique doit être une question à part entière : la catégorie passe du regroupement aux métriques.",
     "Second way, if the chart must be a question of its own: the category moves from the grouping to the metrics.", None),
    (26, 3, 5, "Dans l'« Éditeur », je retire la catégorie du regroupement, puis la somme.",
     "In the Editor, I remove the category from the grouping, then the sum.", None),
    (27, 3, 14, "Nouvelle métrique, « Expression personnalisée » : SumIf, la somme du total si la catégorie vaut Doohickey.",
     "New metric, Custom Expression: SumIf, the sum of the total if the category is Doohickey.",
     "Nouvelle métrique, « Expression personnalisée » : Somme-if, la somme du total si la catégorie vaut Doohickey."),
    (28, 3, 8, "Je la nomme Doohickey, et je fais de même pour Gadget, Gizmo et Widget.",
     "I name it Doohickey, and do the same for Gadget, Gizmo and Widget.", None),
    (29, 3, 12, "Puis le nombre de clients, sans condition : Distinct de « Client », nommé Clients.",
     "Then the number of customers, with no condition: Distinct of Client, named Clients.", None),
    (30, 3, 6, "Je visualise : une colonne par catégorie et les clients, regroupés par mois seulement.",
     "I visualize: one column per category plus customers, grouped by month only.", None),
    (31, 3, 5, "L'empilement de la question est conservé : les clients s'empilent eux aussi, en fine tranche au sommet des barres.",
     "The question's stacking is kept: customers are stacked too, as a thin slice on top of the bars.", None),
    (32, 3, 6, "Et avec l'empilement, Metabase ne sépare plus les axes tout seul. Dans les réglages, onglet « Données », je règle la série Clients :",
     "And with stacking, Metabase no longer splits the axes by itself. In the settings, Data tab, I set the Clients series:", None),
    (33, 3, 6, "courbe, pointillés, et l'axe à droite.",
     "line, dashed, and the axis on the right.", None),
    (34, 3, 7, "Même graphique, dans une seule question, réutilisable partout. La limite : une expression par catégorie, à compléter si une catégorie s'ajoute.",
     "Same chart, in one question you can reuse anywhere. The limit: one expression per category, to update when a category is added.", None),
    # 4. Bonnes pratiques, SQL, conclusion
    (35, 4, 5, "Deux unités différentes sur un même graphique : c'est le cas où un second axe est légitime.",
     "Two different units on one chart: that's when a second axis makes sense.", None),
    (36, 4, 7, "Mais nommez toujours les deux axes, et distinguez la courbe des barres : une autre forme, un autre style.",
     "But always label both axes, and make the line stand out from the bars: another shape, another style.", None),
    (37, 4, 5, "Et ne comparez pas les hauteurs d'un axe à l'autre : la vidéo sur les graphiques trompeurs explique pourquoi.",
     "And don't compare heights across the two axes: the video on misleading charts explains why.", None),
    (38, 4, 5, "Le SQL reste utile quand le total suit une règle que l'éditeur ne sait pas écrire.",
     "SQL is still useful when the total follows a rule the query builder can't express.", None),
    (39, 4, 6, "Sinon : « Visualiser autrement » sur un tableau de bord, ou une expression par catégorie dans une seule question.",
     "Otherwise: Visualize another way on a dashboard, or one expression per category in a single question.", None),
]


def duree(texte, mini):
    return max(len(texte) / DEBIT + 0.3, mini)


def blocs(texte, maxi=84):
    """découpe une réplique en blocs de sous-titres d'au plus `maxi` caractères (deux lignes), aux ponctuations"""
    if len(texte) <= maxi: return [texte]
    morceaux = re.split(r'(?<=[,:;.!?])\s+', texte)
    out, cur = [], ''
    for m in morceaux:
        if cur and len(cur) + 1 + len(m) > maxi: out.append(cur); cur = m
        else: cur = (cur + ' ' + m).strip()
    if cur: out.append(cur)
    res = []
    for b in out:   # un morceau encore trop long : coupe au mot le plus proche du milieu
        while len(b) > maxi:
            i = b.rfind(' ', 0, maxi); res.append(b[:i]); b = b[i + 1:]
        res.append(b)
    return res


t, ph, rep, st = 0.4, [], [], []
for k, (i, partie, mini, fr, en, oral) in enumerate(P):
    if k: t += ECART_PARTIE if partie != P[k - 1][1] else ECART
    d = duree(fr, mini)
    parle = len(fr) / DEBIT + 0.3      # durée estimée de la parole (les gestes peuvent durer plus)
    ph.append({"id": i, "partie": partie, "t": round(t, 2), "fin": round(t + d, 2), "image": "demo",
               "texte_fr": fr, "texte_en": en})
    r = {"id": i, "t": round(t, 2), "texte": fr}
    if oral: r["texte_oral"] = oral
    rep.append(r)
    bs = blocs(fr); total = sum(len(b) for b in bs); a = t
    for b in bs:
        e = a + parle * len(b) / total
        st.append([round(a, 2), round(e, 2), b] + (['haut'] if i in HAUT else [])); a = e
    t += d
duree_totale = round(t + 1.5, 2)
json.dump({"_doc": "création sans vidéo d'origine : tempo ESTIMÉ (ecrire_script.py) ; voix_temps.py recalera sur la voix",
           "phrases": ph}, open(os.path.join(HERE, 'storyboard.json'), 'w'), ensure_ascii=False, indent=1)
json.dump({"_doc": "répliques (ecrire_script.py)", "repliques": rep}, open(os.path.join(HERE, 'script_fr.json'), 'w'),
          ensure_ascii=False, indent=1)
json.dump({"_temps": "storyboard", "_doc": "sous-titres incrustés du prototype (tempo estimé)", "sous_titres": st},
          open(os.path.join(HERE, 'sous_titres_fr.json'), 'w'), ensure_ascii=False, indent=1)
# zooms caméra, définis par phrases (suivent le texte) : (phrase de début, décalage, phrase de fin, 'fin'|décalage,
# centre x, centre y en px CSS, facteur) -> [entrée début, entrée fin, sortie début, sortie fin, cx, cy, f]
# (pas de zoom sur le graphique combiné : il couperait le haut de l'infobulle de décembre ; QA du prototype)
ZOOMS = [
    (16, -0.25, 18, 'fin', 1000, 560, 1.2),    # réglages des séries dans le visualiseur (bas du panneau visible)
    (27, 0.2, 28, 'fin', 390, 700, 1.5),       # éditeur d'expression : SumIf
    (29, 1.2, 29, 'fin', 780, 680, 1.5),       # éditeur d'expression : Distinct
]

PT = {p['id']: p for p in ph}
zooms = []
for a, da, b, db, cx, cy, f in ZOOMS:
    t0 = PT[a]['t'] + da; t1 = PT[b]['fin'] if db == 'fin' else PT[b]['t'] + db
    zooms.append([round(t0, 2), round(t0 + 0.6, 2), round(t1 - 0.6, 2), round(t1, 2), cx, cy, f])
cfg_p = os.path.join(HERE, 'config.json')
if os.path.exists(cfg_p):
    cfg = json.load(open(cfg_p)); cfg['montage']['duree'] = duree_totale; cfg['montage']['zooms'] = zooms
    json.dump(cfg, open(cfg_p, 'w'), ensure_ascii=False, indent=1)
print(len(ph), 'phrases,', sum(len(p[3]) for p in P), 'caractères, durée estimée', duree_totale, 's')
for p in ph: print(f"{p['id']:2d} {p['t']:6.1f} → {p['fin']:6.1f}  {p['texte_fr'][:70]}")
