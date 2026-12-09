#!/usr/bin/env python3
"""Plan de la vidéo « Les expressions personnalisées » (refonte R1 : fusion de custom-expressions et
how-to-create-custom-columns) -> storyboard.json (référence de tempo d'une création sans original).

Chaque phrase : id, texte_en (intention avec les libellés anglais officiels : pivot de glossaire.py / contexte_ecran.py),
texte (brouillon FR, réécrit ensuite par le rédacteur voyant), min (durée minimale du créneau, actions comprises),
image (ce qu'on voit). Les instants sont calculés à la suite : t = fin précédente + pause.
Après la voix : python3 plan.py --voix travail/expressions-personnalisees/clips  -> créneaux = durée réelle des clips.
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
P = []  # (id, texte_en, texte_fr_brouillon, min, image)


def ph(i, en, fr, mn=0, img=''):
    P.append(dict(id=i, texte_en=en, texte=fr, min=mn, image=img))


# ---------------------------------------------------------------- 0. introduction (diapositives)
ph('i1', "In Metabase, a custom expression is a formula, like in a spreadsheet.",
   "Dans Metabase, une expression personnalisée, c'est une formule, comme dans un tableur.", 0,
   "diapo « Une formule, comme dans un tableur » : [Discount] / [Subtotal] → Taux de remise")
ph('i2', "It computes a new value from your columns, every time the question runs, without changing your database.",
   "Elle calcule une nouvelle valeur à partir de vos colonnes, à chaque exécution, sans rien modifier dans la base.", 0,
   "même diapo, mention « calculé à chaque exécution, la base n'est pas modifiée »")
ph('i3', "What can you do with it? First, calculations: a ratio, a percentage, an amount.",
   "À quoi ça sert ? D'abord, à calculer : un ratio, un pourcentage, un montant.", 0,
   "diapo « Que faire avec les expressions ? » ligne 1 : Calculer")
ph('i4', "Then, if-then logic, to sort your rows into categories.",
   "Ensuite, à appliquer une logique si-alors, pour classer vos lignes en catégories.", 0, "ligne 2 : Logique si-alors")
ph('i5', "Working with text: combine, clean up, look for a word.",
   "À travailler le texte : assembler, nettoyer, chercher un mot.", 0, "ligne 3 : Texte")
ph('i6', "And filtering and summarizing your own way, where the menus are not enough.",
   "Et à filtrer ou résumer sur mesure, là où les menus ne suffisent pas.", 0, "ligne 4 : Filtrer et résumer sur mesure")
ph('i7', "There are three types of custom expressions: in columns, filters and aggregations, each one in its own place in the editor.",
   "Il existe trois types d'expressions personnalisées : dans les colonnes, les filtres et les agrégations, chacun à sa place dans l'éditeur.", 0, "diapo « Trois types, trois endroits » : titre")
ph('i8', "A custom column computes one value for each row. It is not an aggregation.",
   "Une colonne personnalisée calcule une valeur pour chaque ligne : ce n'est pas une agrégation.", 0, "1 Colonne personnalisée")
ph('i9', "A custom filter answers true or false, to keep a row or leave it out.",
   "Un filtre personnalisé répond par vrai ou faux, pour garder ou écarter une ligne.", 0, "2 Filtre personnalisé")
ph('i10', "And a custom aggregation computes one result per group: a count, a sum, a share.",
   "Et une agrégation personnalisée calcule un résultat par groupe : un nombre, une somme, une part.", 0, "3 Agrégation personnalisée")
ph('i11', "Along the way: how to write an expression correctly, common mistakes, and a recap.",
   "En chemin : comment bien écrire une expression, les erreurs fréquentes, et un récapitulatif.", 0, "ligne « + bien écrire, erreurs, récapitulatif »")

# ---------------------------------------------------------------- 1. colonne personnalisée (illustration de 016)
ph('s1', "Part one: the custom column.", "Première partie : la colonne personnalisée.", 2.6, "carte de section 1")
ph('c1', "We start from the Orders table, in the editor. We want the discount rate of each order.",
   "Partons de la table Orders, dans l'éditeur. Nous voulons le taux de remise de chaque commande.", 0,
   "éditeur sur Orders, survol de l'étape Données")
ph('c2', "Click Custom column: the expression editor opens.",
   "Cliquez sur « Colonne personnalisée » : l'éditeur d'expressions s'ouvre.", 0, "clic sur Colonne personnalisée, éditeur vide (zoom)")
ph('c3', "Type a bracket: Metabase suggests the columns. Discount, and Tab to accept.",
   "Tapez un crochet : Metabase propose les colonnes. « Discount », et Tab pour valider.", 0, "[Dis → suggestion Discount → Tab")
ph('c4', "Then divided by Subtotal, the order amount before tax.",
   "Puis « divisé par », et « Subtotal », le montant hors taxes.", 0, " / [Subt → Tab")
ph('c5', "Give it a clear name, Discount rate, then Done.",
   "Donnez-lui un nom clair, « Taux de remise », puis « Terminé ».", 0, "nom, Terminé")
ph('c6', "Visualize: the new column appears in the table.",
   "« Visualiser » : la nouvelle colonne apparaît dans le tableau.", 0, "Visualiser, survol de la colonne")
ph('c7', "But many cells are empty: those orders have no discount. An empty value in a calculation gives an empty result.",
   "Mais beaucoup de cases sont vides : ces commandes n'ont pas de remise. Et une valeur vide dans un calcul donne un résultat vide.", 0,
   "survol des cases vides de Discount et de Taux de remise")
ph('c8', "Let's fix it: back to the Editor, and click our column.",
   "Corrigeons : retour à l'« Éditeur », et clic sur notre colonne.", 0, "Éditeur, clic sur la pastille Taux de remise")
ph('c9', "We wrap Discount in coalesce, with zero: the discount if there is one, otherwise zero.",
   "On entoure « Discount » de coalesce, avec zéro : la remise si elle existe, sinon zéro.", 0, "saisie coalesce([Discount], 0) / [Subtotal] (zoom)")
ph('c10', "Update, Visualize: no more empty cells.",
   "On valide, on visualise : plus aucune case vide.", 0, "Mettre à jour, Visualiser")
ph('c11', "The result is a fraction. In the column settings, pick the Percent style.",
   "Le résultat est une fraction : dans les réglages de la colonne, choisissez le style « Pourcentage ».", 0,
   "en-tête → engrenage → Style → Pourcentage")
ph('c12', "Here is a readable discount rate for every order.",
   "Voilà un taux de remise lisible, pour chaque commande.", 0, "survol des pourcentages")

# ---------------------------------------------------------------- 2. bien écrire (zoom de la 015)
ph('s2', "Part two: writing an expression correctly.", "Deuxième partie : bien écrire une expression.", 2.6, "carte de section 2")
ph('e1', "A new column: we want to sort orders into small, medium and large.",
   "Nouvelle colonne : nous voulons classer les commandes en petites, moyennes et grandes.", 0, "éditeur vide (zoom)")
ph('e2', "At the bottom, shortcuts such as Combine columns write the expression for you.",
   "En bas, des raccourcis comme « Combiner des colonnes » écrivent l'expression à votre place.", 0, "survol de Combiner des colonnes")
ph('e3', "Here, we write it. Type ca: functions and columns are listed, with their type.",
   "Ici, écrivons-la. Tapez « ca » : fonctions et colonnes s'affichent, avec leur type.", 0, "liste d'autocomplétion")
ph('e4', "Tab accepts case, and the help reminds you of the arguments: a condition, then the value to return.",
   "Tab valide case, et l'aide rappelle les arguments : une condition, puis la valeur à renvoyer.", 0, "aide de case")
ph('e5', "Columns go between brackets: if Subtotal is greater than 100, Large.",
   "Les colonnes vont entre crochets : si « Subtotal » dépasse 100, « Grande ».", 7.5, "saisie [Subtotal] > 100, \"Grande\"")
ph('e6', "Otherwise, above 50, Medium, and otherwise, Small.",
   "Sinon, au-dessus de 50, Moyenne, et sinon, « Petite ».", 7.5, "saisie , [Subtotal] > 50, Moyenne, \"Petite\" (sans guillemets)")
ph('e7', "An error: Unknown column: Moyenne. Without quotes, Metabase looks for a column with that name.",
   "Erreur : « Colonne inconnue : Moyenne ». Sans guillemets, Metabase cherche une colonne de ce nom.", 0,
   "message d'erreur, Terminé grisé")
ph('e8', "Text goes between double quotes. The error is gone.",
   "Le texte se met entre guillemets droits : l'erreur disparaît.", 0, "correction : \"Moyenne\"")
ph('e9', "Order matters: the first true condition wins. That is why above 100 comes first.",
   "L'ordre compte : la première condition vraie l'emporte. C'est pourquoi « plus de 100 » vient en premier.", 0, "survol des deux conditions")
ph('e10', "The Auto-format button lays the expression out on several lines, easier to read.",
   "Le bouton de mise en forme range l'expression sur plusieurs lignes, plus lisibles.", 0, "clic Auto-format")
ph('e11', "When in doubt, hover the f icon: it is the Function browser, which describes them all.",
   "En cas de doute, survolez l'icône f : c'est le « Navigateur de fonctions », qui les décrit toutes.", 0,
   "survol de l'icône f, infobulle « Navigateur de fonctions » (non ouvert : sa liste commence par les fonctions de date)")
ph('e12', "We name the column Order size, then Done.",
   "Nommons la colonne « Taille de commande », puis « Terminé ».", 0, "nom, Terminé")

# ---------------------------------------------------------------- 3. filtre personnalisé (ET puis OU de 016)
ph('s3', "Part three: the custom filter.", "Troisième partie : le filtre personnalisé.", 2.6, "carte de section 3")
ph('f1', "We want big orders: a total above 100, or more than 4 items.",
   "Nous voulons les grosses commandes : plus de 100 de total, ou plus de 4 articles.", 0, "éditeur, survol de Filtre")
ph('f2', "With the filter menu, add Total greater than 100...",
   "Avec le filtre classique, ajoutons « Total » supérieur à 100…", 8.0, "Filtre → Total → Supérieur à → 100 → Ajouter un filtre")
ph('f3', "...then Quantity greater than 4.",
   "…puis « Quantity » supérieur à 4.", 6.0, "+ → Quantity → Supérieur à → 4 → Ajouter un filtre")
ph('f4', "But two filters add up: Metabase keeps only the orders that meet both conditions at once. That is an AND.",
   "Mais deux filtres se cumulent : Metabase ne garde que les commandes qui remplissent les deux conditions. C'est un ET.", 0,
   "survol des deux pastilles de filtre")
ph('f5', "For an OR, remove them and choose Custom Expression.",
   "Pour un OU, supprimons-les, et choisissons « Expression personnalisée ».", 0, "croix ×2, Filtre → Expression personnalisée")
ph('f6', "A filter expression must answer true or false: Total greater than 100, OR, Quantity greater than 4, each in parentheses.",
   "Une expression de filtre doit répondre par vrai ou faux : « Total » supérieur à 100, OR, « Quantity » supérieur à 4, chacun entre parenthèses.", 9.0,
   "saisie ([Total] > 100) OR ([Quantity] > 4) (zoom)")
ph('f7', "Done, Visualize.", "« Terminé », « Visualiser ».", 2.4, "Terminé, Visualiser")
ph('f8', "Here are orders under 100, kept because of their quantity: it really is an OR.",
   "Voici des commandes de moins de 100, gardées grâce à leur quantité : c'est bien un OU.", 0, "survol Total < 100 / Quantity > 4")
ph('f9', "And our Order size column is here, like any other column.",
   "Et notre colonne « Taille de commande » est là, comme une colonne ordinaire.", 0, "survol de la colonne Taille de commande")

# ---------------------------------------------------------------- 4. agrégation personnalisée
ph('s4', "Part four: the custom aggregation.", "Quatrième partie : l'agrégation personnalisée.", 2.6, "carte de section 4 (filtre retiré dessous)")
ph('a1', "Let's summarize by order size. In Summarize, pick Custom Expression.",
   "Résumons par taille de commande. Dans « Résumer », choisissez « Expression personnalisée ».", 0, "Résumer → Expression personnalisée")
ph('a2', "CountIf counts the rows that meet a condition: here, orders with a discount. SumIf does the same for a sum.",
   "CountIf compte les lignes qui remplissent une condition : ici, les commandes avec remise. SumIf fait de même pour une somme.", 8.0,
   "saisie CountIf([Discount] > 0), nom Commandes avec remise (zoom)")
ph('a3', "Distinct counts unique values: here, customers, not orders.",
   "Distinct compte des valeurs uniques : ici, les clients, et non les commandes.", 7.0, "+ → Distinct([User ID]), nom Clients")
ph('a4', "And you can divide one aggregation by another: total discounts over total subtotals gives the overall discount rate.",
   "Et on peut diviser une agrégation par une autre : la somme des remises sur la somme des montants donne le taux de remise global.", 9.0,
   "+ → Sum([Discount]) / Sum([Subtotal]), nom Taux de remise global")
ph('a5', "We group by Order size, our custom column.",
   "Regroupons par « Taille de commande », notre colonne personnalisée.", 0, "Regrouper par → Taille de commande")
ph('a6', "Visualize, and the rate as a percentage, as before.",
   "On visualise, et on affiche le taux en pourcentage, comme tout à l'heure.", 6.0, "Visualiser, style Pourcentage")
ph('a7', "The finding is clear: small orders get the highest discount rate.",
   "Le constat est net : les petites commandes ont le taux de remise le plus élevé.", 0, "survol des trois lignes")
ph('a8', "One last example, on the Products table: what share of products is well rated?",
   "Dernier exemple, sur la table Products : quelle part des produits est bien notée ?", 5.5, "Nouveau → Question → Products")
ph('a9', "Share gives the share of rows that meet the condition: a rating above 4.",
   "Share donne la part des lignes qui remplissent la condition : une note supérieure à 4.", 8.0, "Résumer → Expression personnalisée → Share([Rating] > 4)")
ph('a10', "Visualize: 38 percent of products have a rating above 4.",
   "On visualise : 38 % des produits ont une note supérieure à 4.", 0, "résultat 38 %")
ph('a11', "By category, in the Summarize panel, then as bars: Gizmo comes first.",
   "Par catégorie, dans le panneau « Résumer », puis en barres : Gizmo arrive en tête.", 7.0, "Résumer → Category, Visualisation → Barres, survol de Gizmo")

# ---------------------------------------------------------------- 5. bonnes pratiques, récapitulatif (diapositives)
ph('b1', "To finish, a few good habits.", "Pour finir, quelques bonnes pratiques.", 0, "diapo « Bonnes pratiques » : titre")
ph('b2', "Columns between brackets, text between quotes.", "Les colonnes entre crochets, le texte entre guillemets.", 0, "puce 1")
ph('b3', "Parentheses as soon as you mix AND and OR.", "Des parenthèses dès que vous mélangez ET et OU.", 0, "puce 2")
ph('b4', "Think about empty values: coalesce replaces them.", "Pensez aux valeurs vides : coalesce les remplace.", 0, "puce 3")
ph('b5', "Sum, Count and other aggregations go in Summarize, not in a column.",
   "Sum, Count et les autres agrégations vont dans « Résumer », pas dans une colonne.", 0, "puce 4")
ph('b6', "Give clear names, and to reuse a calculation, save it in a model or a metric.",
   "Donnez des noms clairs, et pour réutiliser un calcul, enregistrez-le dans un modèle ou une métrique.", 0, "puce 5")
ph('b7', "And for dates, no formula needed: group by month or year, and use relative date filters.",
   "Et pour les dates, inutile d'écrire une formule : regroupez par mois ou par année, et utilisez les filtres relatifs.", 0, "puce 6")
ph('r1', "To sum up: a custom column computes row by row, with case or coalesce for instance.",
   "En résumé : une colonne personnalisée calcule ligne par ligne, avec case ou coalesce par exemple.", 0, "diapo « À retenir » ligne 1")
ph('r2', "A custom filter answers true or false, and allows an OR.",
   "Un filtre personnalisé répond par vrai ou faux, et permet le OU.", 0, "ligne 2")
ph('r3', "A custom aggregation summarizes by group: CountIf, Distinct, Share, or a ratio of two sums.",
   "Une agrégation personnalisée résume par groupe : CountIf, Distinct, Share, ou un ratio de deux sommes.", 0, "ligne 3")
ph('r4', "Your turn now!", "À vous de jouer !", 0, "fin de la diapo")

# durées minimales resserrées après la QA de la 1re version (silences de 4-5 s en e6 et f3) : action la plus tardive + 0,3 s
MIN = {'e5': 5.0, 'e6': 3.2, 'f2': 5.6, 'f3': 4.0, 'a3': 5.0, 'a4': 8.2, 'a6': 5.2, 'a8': 5.8, 'a11': 6.4}
for p_ in P:
    p_['min'] = MIN.get(p_['id'], p_['min'])

PAUSE = 0.35
APRES = {'i2': 0.6, 'i6': 0.6, 'i11': 0.5, 's1': 0.2, 's2': 0.2, 's3': 0.2, 's4': 0.2, 'c12': 0.6, 'e12': 0.6,
         'f9': 0.6, 'a11': 0.8, 'b7': 0.6}


def duree_clip(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
                                capture_output=True, text=True).stdout)


clips = None
if '--voix' in sys.argv:
    clips = sys.argv[sys.argv.index('--voix') + 1]
t = 0.3
for k, p in enumerate(P):
    if clips:
        d = duree_clip(os.path.join(clips, f'{k + 1:02d}.mp3'))
    else:
        d = len(p['texte']) / 14.0 + 0.3
    p['t'] = round(t, 2)
    p['voix'] = round(d, 2)
    p['fin'] = round(t + max(d, p['min']), 2)
    t = p['fin'] + APRES.get(p['id'], PAUSE)
out = dict(titre="Les expressions personnalisées dans Metabase", creation=True,
           _note="création (refonte R1) sans vidéo d'origine : storyboard.json = référence de tempo, généré par plan.py. "
                 "texte_en = intention en anglais (pivot de glossaire.py et contexte_ecran.py), texte = brouillon FR, "
                 "image = ce qui se passe à l'écran ; scenes.js lit les instants par id.",
           duree=round(t + 0.2, 2), phrases=P)
json.dump(out, open(os.path.join(HERE, 'storyboard.json'), 'w'), ensure_ascii=False, indent=1)
print(f"{len(P)} phrases, durée {out['duree']:.1f} s")
