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
    (3, 0, 6, "J'aimerais les réunir : les catégories en barres empilées, et les clients en courbe, sur leur propre axe.",
     "I want both on one chart: categories as stacked bars, and customers as a line on their own axis.", None),
    (4, 0, 5, "Mais l'éditeur de requête ne sait pas le faire directement. Voyons pourquoi.",
     "But the query builder can't do this directly. Let's see why.", None),
    # 1. Pourquoi ça bloque
    (5, 1, 6, "Dans l'« Éditeur », la question fait la somme du total, par mois et par catégorie.",
     "In the Editor, the question sums the total, by month and by category.", None),
    (6, 1, 7, "J'ajoute le nombre de clients : le nombre de valeurs distinctes de « Client ».",
     "I add the number of customers: Number of distinct values of Client.", None),
    (7, 1, 8, "Mais le regroupement vaut pour toutes les métriques : les clients seraient comptés par catégorie, et un client qui achète deux catégories, compté deux fois.",
     "But the grouping applies to all metrics: customers would be counted per category, and a customer buying two categories counted twice.", None),
    (9, 1, 5, "D'ailleurs, Metabase ne trace même pas cette deuxième métrique.",
     "In fact, Metabase doesn't even plot the second metric.", None),
    (10, 1, 7, "En SQL, on s'en sort avec une astuce : le total glissé comme une fausse catégorie. Voici deux façons de s'en passer.",
     "In SQL there is a trick: the total as a fake category. Here are two ways without it.", None),
    # 2. Méthode 1 : combiner deux questions sur le tableau de bord
    (11, 2, 5, "Première façon, sur le tableau de bord : on garde les deux questions, et on les combine.",
     "First way, on the dashboard: keep both questions, and combine them.", None),
    (12, 2, 6, "En mode édition, je survole le graphique du chiffre d'affaires, et je clique sur « Visualiser autrement ».",
     "In edit mode, I hover over the revenue chart and click Visualize another way.", None),
    (13, 2, 7, "Dans « Ajouter plus de données », je cherche « Clients par mois », et je l'ajoute.",
     "In Add more data, I search for Clients par mois and add it.", None),
    (14, 2, 6, "Les deux questions sont alignées mois par mois, mais les clients s'empilent sur les barres.",
     "Both questions are lined up on the month, but customers are stacked on the bars.", None),
    (15, 2, 7, "Plutôt que le type « Combiné », qui choisirait seul la courbe, j'ouvre les « Paramètres » : chaque série a ses réglages.",
     "Rather than the Combo type, which picks the line itself, I open Settings: each series has its own settings.", None),
    (16, 2, 8, "Pour les clients : du bleu, « Type d'affichage » en courbe, en pointillés, et l'axe à droite.",
     "For customers: dark blue, Display type line, dashed, and the axis on the right.", None),
    (17, 2, 5, "Les barres restent empilées, et la courbe a sa propre échelle, à droite.",
     "The bars stay stacked, and the line has its own scale on the right.", None),
    (18, 2, 9, "Les séries portent le nom de la question : je raccourcis ces noms.",
     "Series are named after the question: I shorten them.", None),
    (19, 2, 8, "Onglet « Axes » : je nomme l'axe de gauche, chiffre d'affaires, et celui de droite, nombre de clients.",
     "Axes tab: I label the left axis revenue and the right axis number of customers.", None),
    (20, 2, 7, "Un titre clair, « Sauvegarder », et j'enregistre le tableau de bord.",
     "A clear title, Save, and I save the dashboard.", None),
    (21, 2, 5, "Et voilà : la répartition et le total sur un même graphique, sans SQL.",
     "There it is: the breakdown and the total on one chart, without SQL.", None),
    (22, 2, 6, "En décembre, l'infobulle donne les quatre catégories et les 360 clients du mois.",
     "In December, the tooltip shows the four categories and the month's 360 customers.",
     "En décembre, l'infobulle donne les quatre catégories et les trois cent soixante clients du mois."),
    (23, 2, 6, "Une condition : les deux questions doivent être regroupées sur la même période, ici, par mois. Sinon, le graphique est faux.",
     "One condition: both questions must be grouped by the same period, here the month. Otherwise the chart is wrong.", None),
    (24, 2, 5, "Et un filtre du tableau de bord doit être relié à chacune des deux questions.",
     "And a dashboard filter has to be connected to each of the two questions.", None),
    # 3. Méthode 2 : une seule question
    (25, 3, 7, "Deuxième façon, pour en faire une question à part entière : la catégorie passe du regroupement aux métriques.",
     "Second way, to make it a question of its own: the category moves from the grouping to the metrics.", None),
    (26, 3, 5, "Dans l'« Éditeur », je retire la catégorie du regroupement, puis la somme.",
     "In the Editor, I remove the category from the grouping, then the sum.", None),
    (27, 3, 11, "Nouvelle métrique, « Expression personnalisée » : SumIf, la somme du total si la catégorie vaut Doohickey.",
     "New metric, Custom Expression: SumIf, the sum of the total if the category is Doohickey.",
     "Nouvelle métrique, « Expression personnalisée » : seum if, la somme du total si la catégorie vaut Doohickey."),
    (28, 3, 7, "Je la nomme Doohickey, et de même pour Gadget, Gizmo et Widget.",
     "I name it Doohickey, and the same for Gadget, Gizmo and Widget.", None),
    (29, 3, 9, "Puis le nombre de clients : Distinct de « Client », nommé Clients.",
     "Then the number of customers: Distinct of Client, named Clients.",
     "Puis le nombre de clients : distinnkte de « Client », nommé Clients."),
    (30, 3, 6, "Je visualise : une colonne par catégorie, plus les clients, par mois seulement.",
     "I visualize: one column per category, plus customers, by month only.", None),
    (31, 3, 5, "L'empilement de la question est conservé : les clients s'empilent aussi, en fine tranche au sommet.",
     "The question's stacking is kept: customers are stacked too, as a thin slice on top.", None),
    (32, 3, 6, "Et en empilant, Metabase ne sépare plus les axes. Dans les réglages, onglet « Données », je règle la série Clients :",
     "And when stacking, Metabase no longer splits the axes. In the settings, Data tab, I set the Clients series:", None),
    (33, 3, 6, "courbe, pointillés, et l'axe à droite.",
     "line, dashed, and the axis on the right.", None),
    (34, 3, 7, "Même graphique, dans une seule question. La limite : une expression par catégorie, à compléter si une catégorie s'ajoute.",
     "Same chart, in one question. The limit: one expression per category, to update when a category is added.", None),
    # 4. Bonnes pratiques, SQL, conclusion
    (35, 4, 5, "Deux unités différentes : c'est le cas où un second axe est légitime.",
     "Two different units: that's when a second axis makes sense.", None),
    (36, 4, 7, "Mais nommez toujours les deux axes, et distinguez la courbe des barres : une autre forme, un autre style.",
     "But always label both axes, and make the line stand out from the bars: another shape, another style.", None),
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
if os.path.exists(os.path.join(HERE, 'storyboard_estime.json')):   # un nouveau texte annule le recalage sur la voix
    os.remove(os.path.join(HERE, 'storyboard_estime.json'))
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
    (16, -0.25, 17, 'fin', 1000, 560, 1.2),    # réglages des séries dans le visualiseur (bas du panneau visible)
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
    cfg['montage']['zooms_phrases'] = [list(z) for z in ZOOMS]
    json.dump(cfg, open(cfg_p, 'w'), ensure_ascii=False, indent=1)
print(len(ph), 'phrases,', sum(len(p[3]) for p in P), 'caractères, durée estimée', duree_totale, 's')
for p in ph: print(f"{p['id']:2d} {p['t']:6.1f} → {p['fin']:6.1f}  {p['texte_fr'][:70]}")
