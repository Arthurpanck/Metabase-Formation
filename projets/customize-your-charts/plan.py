#!/usr/bin/env python3
"""Plan de « Paramétrer et personnaliser un graphique » (création originale, sans vidéo d'origine).

Une seule source pour la chronologie : la liste PHRASES ci-dessous (brouillon FR, intention EN, image, cartes).
- Avant la voix : chaque réplique dure  max(len(texte)/14,5 + 0,3 ; min)  et suit la précédente après `gap` s.
- Après la voix (travail/customize-your-charts/clips/NN.mp3 présents) : durée réelle du clip (silences retirés)
  + 0,25 s, toujours au moins `min` (le temps qu'il faut aux gestes de la réplique).
Écrit storyboard.json (t, fin) et, s'il existe, recale les t de script_fr.json (même nombre de répliques).

Les gestes de scenes.js sont accrochés aux mots des répliques (W(n, 'mot')) : voir scenes.js.

  python3 plan.py            # storyboard.json (+ script_fr.json)
  python3 plan.py --voix     # idem, avec les durées réelles des clips
"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
CLIPS = os.path.join(HERE, '../../travail/customize-your-charts/clips')
RESPIRATION, RESPIRATION_SECTION = 0.4, 0.7

# (id, gap avant, durée minimale, carte, texte FR (brouillon), intention EN, image)
PHRASES = [
    # --- introduction (cartes) ---
    ('promesse', 0.3, 0, 'avant_apres', "Metabase choisit le graphique pour vous. Quelques réglages suffisent pour qu'il se lise d'un coup d'œil.",
     "Metabase picks the chart for you. A few settings make it readable at a glance.", "carte : graphique brut → graphique soigné"),
    ('plan', 0.4, 0, 'plan', "Au programme : où trouver les réglages, le format des nombres, les séries et leurs couleurs, les axes et les repères, la mise en forme conditionnelle des tableaux, puis le camembert et le nombre.",
     "Agenda: where the settings are, number formatting, series and colors, axes and reference lines, table conditional formatting, then pie and number charts.", "carte : plan en six parties"),
    ('exemple', 0.4, 0, 'exemple', "Notre exemple : la revue mensuelle des ventes d'une entreprise, construite sur la base d'exemple de Metabase.",
     "Our example: a company's monthly sales review, built on Metabase's Sample Database.", "carte : tableau de bord Revue mensuelle des ventes (vignette)"),
    # --- 1. où sont les réglages ---
    ('s1', 0.6, 3.0, 'section1', "Première partie : où sont les réglages ?", "Part one: where are the settings?", "carte de section 1"),
    ('ventes', 0.5, 0, None, "Voici « Ventes mensuelles » : le chiffre d'affaires de chaque mois, en barres.",
     "Here is Monthly sales: revenue per month, as bars.", "question Ventes mensuelles (barres), survol des barres"),
    ('roue', 0.3, 0, None, "Tous les réglages sont derrière la roue dentée, en bas à gauche.",
     "All settings are behind the gear icon, bottom left.", "clic sur la roue dentée"),
    ('onglets', 0.3, 3.0, None, "Pour des barres, trois onglets : « Données », « Affichage » et « Axes ».",
     "For a bar chart, three tabs: Data, Display and Axes.", "survol des trois onglets"),
    ('visualisation', 0.3, 0, None, "Le bouton « Visualisation », juste à côté, change de type de graphique : les onglets s'adaptent.",
     'The Visualization button, right next to it, changes the chart type: the tabs adapt.', 'survol du bouton Visualisation'),
    ('serie_menu', 0.3, 0, None, "Dans « Données », chaque série a son menu « … » : son style, et le format de ses nombres.",
     "In Data, each series has a … menu: its style and its number formatting.", "survol de la série, clic sur …"),
    # --- 2. format des nombres ---
    ('s2', 0.6, 3.0, 'section2', "Deuxième partie : le format des nombres.", "Part two: number formatting.", "carte de section 2"),
    ('devise', 0.4, 3.6, None, "Onglet « Mise en forme » : le « Style » est sur « Normal ». Choisissons « Devise ».",
     "Formatting tab: Style is Normal. Let's pick Currency.", "Mise en forme → Style → Devise"),
    ('euro', 0.3, 3.0, None, "Puis l'« Unité de devise » : l'euro.", "Then the Unit of currency: Euro.", "Unité de devise → Euro"),
    ('libelle_devise', 0.3, 0, None, "Elle s'affiche par son symbole, son code ou son nom : gardons le symbole.",
     "It can show as its symbol, its code or its name: let's keep the symbol.", "survol des trois styles de libellé"),
    ('decimales', 0.3, 2.6, None, "Et zéro décimale : « Nombre de décimales », 0.", "And zero decimals: Number of decimal places, 0.", "Nombre de décimales 0"),
    ('separateurs', 0.3, 2.8, None, 'Le « Style de séparateur » propose plusieurs écritures des milliers et des décimales.',
     'Separator style offers several ways to write thousands and decimals.', 'ouverture de la liste des séparateurs'),
    ('conversion', 0.3, 0, None, "Attention : c'est un affichage. Metabase ne convertit pas les montants.",
     "Careful: this is display only. Metabase does not convert amounts.", "repos sur le graphique"),
    ('autres', 0.3, 0, None, 'Ce menu propose aussi « Multiplier par un nombre », un préfixe et un suffixe.',
     "This menu also offers the thousands separator, Multiply by a number, a prefix and a suffix.", "survol des champs"),
    ('axe_euros', 0.3, 0, None, "Fermons-le : l'axe et les infobulles sont en euros.", "Close it: the axis and tooltips are in euros.", "fermeture, survol d'une barre"),
    ('sauver1', 0.3, 2.4, None, "Sauvegardez, en remplaçant la question d'origine : elle retrouve son titre.", "Save, replacing the original question.", "Sauvegarder → Sauvegarder"),
    ('taux', 0.6, 0, None, "Autre cas courant : un taux. Ici, la part des commandes avec remise : 0,12 veut dire 12 %.",
     "Another common case: a rate. Here, the share of orders with a discount: 0.12 means 12%.", "coupe : Taux de remise par mois (courbe), survol d'un point"),
    ('pourcentage', 0.3, 4.2, None, "Même chemin : la roue dentée, le menu de la série, puis le style « Pourcentage ».",
     "Same path: the gear, the series menu, then the Percent style.", "roue → … → Mise en forme → Style → Pourcentage"),
    ('pct_axe', 0.3, 0, None, "Metabase multiplie par cent et ajoute le signe : l'axe va de 0 à 15 %.",
     "Metabase multiplies by one hundred and adds the sign: the axis goes from 0 to 15%.", "fermeture, survol de l'axe"),
    ('deja_pct', 0.3, 0, None, "Si vos chiffres sont déjà en pourcents, ajoutez plutôt un suffixe.",
     "If your figures are already percentages, add a suffix instead.", "repos"),
    ('sauver2', 0.3, 2.4, None, "Sauvegardons.", "Let's save.", "Sauvegarder → Sauvegarder"),
    # --- 3. séries et couleurs ---
    ('s3', 0.6, 3.0, 'section3', "Troisième partie : les séries et leurs couleurs.", "Part three: series and their colors.", "carte de section 3"),
    ('ajout', 0.5, 0, None, "Ajoutons une série au graphique des ventes : le nombre de commandes.",
     "Let's add a series to the sales chart: the number of orders.", "coupe : Ventes mensuelles, clic sur Éditeur"),
    ('metrique', 0.3, 4.5, None, "Une série de plus, c'est un calcul de plus : dans « Résumer », ajoutez « Nombre de lignes », puis « Visualiser ».",
     "A series is a metric: in Summarize, add Count of rows, then Visualize.", "+ → Nombre de lignes → Visualiser"),
    ('second_axe', 0.3, 0, None, "Deux séries aux échelles très différentes : Metabase ajoute un second axe, à droite.",
     "Two series with very different scales: Metabase adds a second axis on the right.", "survol de l'axe de droite"),
    ('renommer', 0.3, 4.5, None, "Dans les réglages, ouvrez le menu de la nouvelle série et renommez-la « Commandes ».",
     "In the settings, open the new series' menu and rename it Orders.", "roue → … Nombre → nom → Commandes"),
    ('combine', 0.3, 3.0, None, "Affichons-la en courbe, sur l'axe de droite : c'est un graphique combiné.",
     "Show it as a line, on the right axis: that's a combo chart.", "type courbe → axe Droite"),
    ('courbe_opts', 0.3, 0, None, "Pour une courbe, le menu ajoute la forme et le style de la ligne, sa taille et les points.",
     "For a line, the menu adds line shape and style, its size and the dots.", "survol des options de courbe"),
    ('renommer2', 0.3, 4.0, None, "La première série devient « Chiffre d'affaires ».", "The first series becomes Revenue.", "… Somme de Montant → nom"),
    ('couleur', 0.3, 2.8, None, "Pour sa couleur, un clic sur la pastille : un bleu plus foncé.",
     "For its color, click the swatch: a darker blue.", "pastille → bleu foncé"),
    ('ordre', 0.3, 0, None, 'À gauche de chaque série, la poignée permet de changer leur ordre.',
     'To the left of each series, the handle lets you change their order.', 'fermeture du menu, survol de la poignée'),
    ('legende', 0.3, 2.6, None, "La légende reprend les nouveaux noms. Sauvegardez.", "The legend shows the new names. Save.", "fermeture, survol de la légende, sauvegarde"),
    ('ventilation', 0.6, 0, None, "Avec une ventilation, ici par catégorie, chaque catégorie est une série, avec sa couleur.",
     "With a breakout, here by category, each category is a series with its own color.", "coupe : Ventes mensuelles par catégorie, survol de la légende"),
    ('cent', 0.3, 3.2, None, "Dans « Affichage », choisissez « Empiler - 100% ».", "In Display, choose Stack - 100%.", "roue → Affichage → Empiler - 100%"),
    ('parts', 0.3, 0, None, "Chaque mois vaut 100 % : on compare la part de chaque catégorie, mois après mois.",
     "Each month is 100%: you compare each category's share, month after month.", "survol d'un segment"),
    ('sauver3', 0.3, 2.4, None, "Sauvegardons.", "Let's save.", "Sauvegarder → Sauvegarder"),
    # --- 4. axes et repères ---
    ('s4', 0.6, 3.0, 'section4', "Quatrième partie : les axes et les repères.", "Part four: axes and reference lines.", "carte de section 4"),
    ('objectif', 0.5, 4.0, None, "Retour aux ventes mensuelles. Les repères sont dans « Affichage » : activez la « Ligne d'objectif ».",
     "Back to monthly sales. Reference lines are in Display: turn on Goal line.", "coupe : Ventes mensuelles, roue → Affichage → Ligne d'objectif"),
    ('objectif_val', 0.3, 4.2, None, "Valeur : 20 000 euros par mois. Libellé : « Objectif mensuel ».",
     "Value: 20,000 euros per month. Label: Monthly goal.", "saisie 20000, libellé"),
    ('alerte', 0.3, 0, None, "Bon à savoir : une ligne d'objectif peut aussi déclencher une alerte par e-mail.",
     'Good to know: a goal line can also trigger an email alert.', "survol de la ligne d'objectif"),
    ('tendance', 0.3, 0, None, "Puis la « Courbe de tendance » : la direction générale, ici une hausse régulière.",
     "Then Trend line: the overall direction, here a steady rise.", "Courbe de tendance, survol"),
    ('valeurs', 0.3, 0, None, "« Afficher les valeurs sur les points de données » écrit les montants ; « Certaines » évite l'encombrement.",
     "Show values on data points writes the amounts; Some avoids clutter.", "interrupteur des valeurs, survol de Certaines"),
    ('axe_x', 0.3, 3.0, None, "Dans « Axes », renommez l'axe horizontal : « Mois » suffit.", "In Axes, rename the X axis: Month is enough.", "Axes → libellé → Mois"),
    ('axe_y', 0.3, 0, None, "Pour l'axe vertical : son libellé, une plage automatique ou des bornes fixes, et l'échelle, linéaire ou logarithmique.",
     "For the Y axis: its label, auto range or fixed bounds, and the scale, linear or log.", "défilement, survol des réglages de l'axe Y"),
    ('plage_fixe', 0.3, 3.2, None, 'Sans la plage automatique, vous fixez vous-même le minimum et le maximum : pratique pour comparer deux graphiques.',
     'Turn off auto range to set the min and max yourself: handy to compare two charts.', 'interrupteur, champs Min / Max'),
    ('sauver4', 0.3, 2.4, None, "Sauvegardez : les réglages restent attachés à la question.", "Save: the settings stay with the question.", "Sauvegarder → Sauvegarder"),
    # --- 5. tableaux ---
    ('s5', 0.6, 3.0, 'section5', "Cinquième partie : les tableaux et la mise en forme conditionnelle.", "Part five: tables and conditional formatting.", "carte de section 5"),
    ('tab_onglets', 0.5, 0, None, 'Le catalogue des produits est un tableau : ses onglets sont « Colonnes », « Affichage » et « Mise en forme conditionnelle ».',
     "A table has its own tabs: Columns, Display and Conditional formatting.", "coupe : Catalogue produits, roue, survol des onglets"),
    ('oeil', 0.3, 0, None, "Dans « Colonnes », l'œil masque une colonne : ici, le fournisseur.", "In Columns, the eye hides a column: here, the vendor.", "œil de Fournisseur"),
    ('mini', 0.3, 3.0, None, "Le menu « … » de « Prix » : activez « Afficher un mini diagramme en barres ».",
     "The … menu of Price: turn on Show a mini bar chart.", "… de Prix → mini diagramme"),
    ('titre_col', 0.3, 3.4, None, "Juste au-dessus, « Titre de colonne » renomme l'en-tête : « Prix de vente ».",
     'Just above, Column title renames the header: Sale price.', 'Titre de colonne → Prix de vente'),
    ('mini_res', 0.3, 0, None, "Chaque prix a sa petite barre : on compare d'un coup d'œil.", "Each price gets a small bar: compare at a glance.", "fermeture, survol de la colonne"),
    ('regle', 0.3, 4.0, None, "Onglet « Mise en forme conditionnelle » : « Ajouter une règle », pour la colonne « Note ».",
     "Conditional formatting tab: Add a rule, for the Rating column.", "onglet → Ajouter une règle → Note"),
    ('styles', 0.3, 0, None, "Deux styles : une couleur unique selon une condition, ou une plage de couleurs, du plus petit au plus grand.",
     "Two styles: a single color based on a condition, or a color range from smallest to largest.", "survol des deux styles"),
    ('condition', 0.3, 5.0, None, "Si la note est inférieure à 3 : en rouge, et toute la ligne en surbrillance.",
     "If the rating is less than 3: red, and highlight the whole row.", "opérateur, 3, couleur, interrupteur"),
    ('mal_notes', 0.3, 2.6, None, 'Les produits mal notés sautent aux yeux.', "Poorly rated products stand out. Save.", "fin de règle, survol, sauvegarde"),
    # --- 6. camembert et nombre ---
    ('regle2', 0.3, 5.0, None, 'Deuxième règle, sur la colonne « Prix » : une « Plage de couleurs », du rouge pour les petits prix au vert pour les grands.',
     'Second rule, as a Color range, on Sale price: from lightest to darkest.', 'Ajouter une règle → Prix de vente → Plage de couleurs'),
    ('ordre_regles', 0.3, 2.8, None, "Les règles s'appliquent dans l'ordre de la liste : celle du haut l'emporte, et on les réordonne en les glissant. Sauvegardez.",
     'Rules apply in list order: the top one wins, and you reorder them by dragging. Save.', 'Ajouter la règle, survol de la liste, sauvegarde'),
    ('s6', 0.6, 3.0, 'section6', "Dernière partie : le camembert et le nombre ont leurs propres réglages.", "Last part: pie and number charts have their own settings.", "carte de section 6"),
    ('camembert', 0.5, 0, None, "Un camembert n'a pas d'axes : deux onglets, « Données » et « Affichage ».",
     "A pie chart has no axes: two tabs, Data and Display.", "coupe : Ventes par catégorie (camembert), roue, survol des onglets"),
    ('camembert2', 0.3, 0, None, 'Dans « Données », une couleur par part ; dans « Affichage », les pourcentages, ici « Sur le graphique », et le seuil sous lequel les petites parts sont regroupées.',
     "In Data, one color per slice; in Display, percentages and the minimum slice size.", "survol des pastilles, onglet Affichage"),
    ('renvoi', 0.3, 3.2, None, 'Sauvegardez. Notre vidéo “Camembert lisible dans Metabase” détaille ces réglages.', "Our video on readable pie charts covers these settings.", "repos"),
    ('nombre', 0.5, 0, None, "La carte « Nombre », elle, a un onglet « Couleurs conditionnelles ».",
     "The Number card has a Conditional colors tab.", "coupe : Chiffre d'affaires du mois dernier, roue, onglet"),
    ('plage', 0.3, 5.5, None, "Ajoutez une plage : de 20 000 à 30 000, en vert. Le chiffre du mois passe au vert.",
     "Add a range: from 20,000 to 30,000, in green. This month's figure turns green.", "Ajouter une plage, Min, Max, couleur"),
    ('sauver6', 0.3, 2.4, None, "Sauvegardez.", "Save.", "Sauvegarder → Sauvegarder"),
    # --- fin ---
    ('loc1', 0.6, 4.0, None, "Pour toute l'équipe, un administrateur règle les formats par défaut : « Admin », puis « Localisation ».",
     'For the whole team, an admin sets default formats: Admin, then Localization.', 'menu Paramètres → Admin → Localisation'),
    ('loc2', 0.3, 3.6, None, "Dans « Devise », « Euro » : tout montant au style « Devise » s'affichera en euros.",
     'Under Currency, Euro: any amount in Currency style will show in euros.', 'Unité de devise → Euro'),
    ('tdb', 0.6, 0, None, "Sur le tableau de bord, chaque carte garde ses réglages.", "On the dashboard, each card keeps its settings.", "coupe : tableau de bord Revue mensuelle des ventes"),
    ('recap1', 0.5, 0, 'recap', "En résumé : la roue dentée ouvre les réglages, et ses onglets dépendent du graphique.",
     "In short: the gear opens the settings, and its tabs depend on the chart.", "carte récapitulative"),
    ('recap2', 0.3, 0, 'recap', "Le menu « … » d'une série règle son nom, sa couleur, son type et ses nombres ; « Affichage » ajoute les repères.",
     "A series' … menu sets its name, color, type and numbers; Display adds reference lines.", "carte récapitulative"),
    ('recap3', 0.3, 0, 'recap', "Et pour toute l'équipe, les formats par défaut se règlent dans la localisation.",
     "And an admin can set euro as the default, in the localization settings.", "carte récapitulative"),
]


def duree_reelle(n):
    f = os.path.join(CLIPS, f'{n:02d}.mp3')
    if not os.path.exists(f): return None
    tmp = os.path.join(CLIPS, '_plan.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af',
                    'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,'
                    'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse',
                    '-ar', '44100', '-ac', '1', tmp], check=True)
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', tmp]))
    os.remove(tmp); return d


def main():
    voix = '--voix' in sys.argv
    t, out = 0.0, []
    for n, (pid, gap, mn, carte, texte, en, image) in enumerate(PHRASES, 1):
        # respiration : le temps de voir l'effet de chaque geste (débit de la voix ≈ 17 car./s)
        t += gap + (RESPIRATION_SECTION if (carte or '').startswith('section') else RESPIRATION) * (n > 1)
        d = duree_reelle(n) if voix else None
        d = (d + 0.25) if d is not None else len(texte) / 14.5 + 0.3
        d = max(d, mn)
        out.append({'n': n, 'id': pid, 't': round(t, 2), 'fin': round(t + d, 2), 'carte': carte,
                    'texte_en': en, 'texte': texte, 'image': image})
        t += d
    duree = round(t + 0.25, 2)   # fin 0,5 s après la dernière réplique (t inclut 0,25 s après le clip)
    sb = {'titre': "Paramétrer et personnaliser un graphique", 'creation': True,
          '_note': "création originale sans vidéo d'origine : storyboard généré par plan.py (t, fin = créneau de chaque "
                   "réplique, estimé puis réel après la voix). texte_en = intention en anglais (pivot pour glossaire.py et "
                   "contexte_ecran.py), texte = brouillon FR, image = ce que montre l'écran.",
          'duree': duree, 'phrases': out}
    json.dump(sb, open(os.path.join(HERE, 'storyboard.json'), 'w'), ensure_ascii=False, indent=1)
    sp = os.path.join(HERE, 'script_fr.json')
    if os.path.exists(sp):
        s = json.load(open(sp))
        assert len(s['repliques']) == len(out), 'script_fr.json : nombre de répliques différent du plan'
        for r, p in zip(s['repliques'], out): r['t'] = p['t']
        json.dump(s, open(sp, 'w'), ensure_ascii=False, indent=1)
    cfg_p = os.path.join(HERE, 'config.json'); cfg = json.load(open(cfg_p))
    cfg['montage']['duree'] = duree; json.dump(cfg, open(cfg_p, 'w'), ensure_ascii=False, indent=1)
    print(f'{len(out)} répliques, durée {duree:.1f} s ({int(duree // 60)} min {duree % 60:04.1f})' + (' [voix]' if voix else ' [estimée]'))


if __name__ == '__main__':
    main()
