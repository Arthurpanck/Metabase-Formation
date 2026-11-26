# Spécification de tableau-to-metabase-cheat-sheet (coordonnées CSS = pixels natifs / 2)
IMG = 'cdn.metabase.com/learn/images/cheat-sheets/tableau-to-metabase-cheat-sheet.webp'
ECH = 2
C = '#5A6072'; L = '#4C5773'; V = '#8D93A5'; B = '#fff'
ITEMS = []
def it(**k): ITEMS.append(k)
# --- barres sombres : texte centré, blanc, gras
for (x0, x1, y, t) in [(40, 600, 268, 'Comment ça s’appelle dans Metabase&nbsp;?'), (40, 600, 768, 'En quoi le flux de travail diffère-t-il&nbsp;?'),
                       (40, 600, 1164, 'Comment parcourir les données&nbsp;?'), (680, 1360, 116, 'Fonctionnalités de Metabase'),
                       (680, 1360, 1120, 'Métriques et regroupements'), (1440, 2000, 116, 'Comment créer des visualisations&nbsp;?'),
                       (1440, 2000, 756, 'Visualisations de données dans Metabase')]:
    it(r=(x0, y, x1, y + 40), t=t, s=24, so=24.5, c=B, p=700, al='center', x=x0 - 6, w=x1 - x0 + 12, pad=4)
# titre
it(r=(40, 120, 600, 232), t='Comment utiliser Metabase<br>quand on connaît Tableau&nbsp;?', s=34, so=28.6, c=B, p=700, al='center', x=34, w=572, lh=40, pad=5)
# bandeaux gris (Tableau / Metabase inchangés)
it(r=(680, 175, 1360, 205), t='Requêtes', s=20.5, so=20.3, c=C, p=700, al='center', x=674, w=690)
it(r=(680, 608, 1360, 641), t='Organisation et partage', s=20.5, so=20.3, c=C, p=700, al='center', x=674, w=690)
# --- tableau des correspondances (colonne Metabase)
fr = ['Constructeur de requêtes /<br>Question', 'Résumé (agrégation)', 'Regrouper par', 'Collection', 'Tableau de bord', 'Colonne personnalisée', 'Intégration', 'Alerte']
for i, t in enumerate(fr):
    y = 373 + 46 * i
    if i == 0: it(r=(326, y + 6, 600, y + 40), t=t, s=17.5, so=20.3, c=C, p=700, lh=19, base=y + 19.5, w=272)
    else: it(r=(326, y + 6, 600, y + 40), t=t, s=20.5, so=20.3, c=C, p=700, w=272)
# --- paragraphes du flux de travail
it(r=(40, 880, 600, 970), t='Vous créez des visualisations en glissant-déposant des champs sur les étagères et les fiches des Worksheets, puis vous les ajoutez à des Dashboards et à des Stories.', s=20.5, so=20.3, lh=30, w=548)
it(r=(40, 1036, 600, 1126), t='Vous agrégez vos données dans le constructeur de requêtes et enregistrez le résultat en questions, à ranger dans des collections et à ajouter à des tableaux de bord.', s=20.5, so=20.3, lh=30, w=548)
# --- parcourir les données (listes numérotées : numéros d'origine conservés)
for (y0, y1, t) in [(1280, 1306, 'Ouvrez l’onglet <b>Data Source</b>.'), (1312, 1340, 'Toutes les tables sont dans le volet de gauche.'),
                    (1344, 1402, 'Cliquez sur le nom d’une table pour voir ses données, ou modifiez les métadonnées dans la Metadata Grid.'),
                    (1475, 1503, 'Ouvrez <b>Bases de données</b> dans la barre latérale.'), (1510, 1539, 'Choisissez votre base pour voir la liste de ses tables.'),
                    (1545, 1607, 'Cliquez sur le nom de la table pour voir ses données, ou sur l’icône de livre pour voir et modifier ses métadonnées.')]:
    it(r=(71, y0, 600, y1), t=t, s=20.5, so=20.3, lh=32 if y0 < 1400 else 35, x=74.5, w=525)
# --- fonctionnalités : libellés (icônes conservées) et descriptions
feat = [(220, 278, 'Constructeur<br>de requêtes', 'Au lieu du <b>glisser-déposer</b> de Tableau, vous construisez vos requêtes visuellement.'),
        (283, 343, 'Questions', 'À la place des <b>Sheets</b>&nbsp;: les résultats de vos requêtes, avec leurs visualisations.'),
        (349, 409, 'Modèle', 'Une requête enregistrée et réutilisable, point de départ d’analyses plus détaillées.'),
        (416, 472, 'Métriques', 'Des calculs prédéfinis pour des mesures cohérentes et réutilisables.'),
        (481, 541, 'Tableau<br>de bord', 'Des questions organisées en onglets sur une seule page, comme le dashboard de Tableau.'),
        (550, 582, 'Requête native', 'Éditeur de code natif pour écrire du SQL.'),
        (652, 710, 'Collections', 'Comme les <b>Folders</b> de Tableau, elles rangent vos questions, tableaux de bord et modèles.'),
        (722, 751, 'Intégration', 'Intégrez vos tableaux de bord à des sites externes.'),
        (760, 793, 'Partage public', 'Créez un lien public vers vos tableaux de bord.'),
        (802, 836, 'Autorisations', 'Contrôlez qui peut voir et modifier quelles données.'),
        (903, 963, 'Mise en cache', 'Stocke temporairement les résultats pour accélérer les requêtes répétées.'),
        (969, 1029, 'Analyses<br>d’utilisation', 'Suivez l’activité dans Metabase pour voir comment chacun utilise les données.'),
        (1037, 1095, 'Radiographies', 'Génère automatiquement des analyses pour repérer motifs et tendances dans vos données.')]
for (y0, y1, lab, desc) in feat:
    n = lab.count('<br>')
    it(r=(701, y0, 849, min(y1, y0 + 32)), t=lab, s=20 if n else 20.5, so=20.3, c=L, p=700, lh=21, x=704, w=148, dy=(-3 if n else 0))
    it(r=(850, y0, 1362, y1), t=desc, s=20.5, so=20.3, lh=31.5, x=853, w=505)
# --- métriques et regroupements
it(r=(680, 1238, 1360, 1300), t='Vous répartissez vos champs en Dimensions et en Measures pour organiser vos données avant de les visualiser.', s=20.5, so=20.3, lh=35, w=670)
it(r=(680, 1376, 1360, 1508), t='Inutile de classer vos colonnes de cette façon. Dans le constructeur de requêtes, utilisez plutôt <i>Résumer</i> sur la colonne où vous voulez calculer une métrique, et <i>Regrouper par</i> sur la colonne qui sert au regroupement, comme les Dimensions dans Tableau.', s=20.5, so=20.3, lh=35, w=662)
# --- créer des visualisations : listes (numéros conservés)
for (y0, y1, t) in [(235, 263, 'Ouvrez un nouveau Worksheet.'), (270, 298, 'Glissez des champs dans Columns et Rows.'),
                    (305, 330, 'Ajoutez des détails avec la Marks Card.'), (340, 368, 'Choisissez la visualisation dans le panneau Show Me.'),
                    (443, 471, 'Nouvelle question&nbsp;: cliquez sur <b>+ Nouveau</b>, puis <b>Question</b>.'),
                    (478, 541, 'Choisissez une table de votre base, ou partez d’une question ou d’un modèle existant.'),
                    (548, 611, 'Dans le constructeur de requêtes, <b>filtrez</b>, <b>résumez</b> vos données et <b>regroupez-les</b> par colonne si besoin.'),
                    (618, 681, 'Metabase propose une visualisation adaptée à votre requête&nbsp;; changez-la avec le bouton Visualisation.'),
                    (688, 716, 'Enregistrez votre question dans la collection voulue.')]:
    it(r=(1469, y0, 2002, y1), t=t, s=20.5, so=20.3, lh=35, x=1472.5, w=528)
# --- vignettes de visualisations (libellés centrés sous les icônes)
cx = [1474, 1594.5, 1715, 1835.5, 1955.5]
bases = {876: 881.5, 1008: 1013.5, 1140: 1145, 1271: 1276.5}
rows = [(876, 903, ['Table', 'Courbe', 'Barres', 'Aire', 'Nombre']),
        (1008, 1038, ['Barres<br>horizontales', 'Tableau croisé<br>dynamique', 'Entonnoir', 'Tendance', 'Jauge']),
        (1140, 1170, ['Carte', 'Progression', 'Visualisation<br>détaillée', 'Combiné', 'Cascade']),
        (1271, 1301, ['Nuage<br>de points', 'Camembert', 'Sankey'])]
for (y0, y1, labs) in rows:
    for j, t in enumerate(labs):
        x0 = cx[j] - 60 if not (y0 == 1271 and j == 1) else 1530; x1 = cx[j] + 60 if not (y0 == 1271 and j == 1) else 1675
        if y0 == 1271 and j == 2: x0, x1 = 1680, 1760
        it(r=(x0, y0, x1, y1), t=t, s=18.5 if '<br>' in t else 20.5, base=bases[y0] + 15.6, c=V, al='center', x=cx[j] - 70 if not (y0 == 1271 and j == 1) else 1532.5, w=140, lh=21, pad=3)
# --- encadré final
it(r=(1440, 1388, 2000, 1420), t='Prêt à vous lancer avec Metabase&nbsp;?', s=24, so=24.5, c=B, p=700, al='center', x=1432, w=572)
it(r=(1440, 1430, 2000, 1458), t='Pour démarrer vite, lisez notre guide <b><u>Bien démarrer</u></b>.', s=20, so=20.3, c=B, al='center', x=1432, w=572)
it(r=(1440, 1466, 2000, 1494), t='Pour en savoir plus, consultez notre <b><u>documentation</u></b>.', s=20, so=20.3, c=B, al='center', x=1432, w=572)
it(r=(1568, 1512, 2000, 1550), t='Bienvenue dans la communauté Metabase&nbsp;!', s=19.5, so=20.3, c=B, p=700, x=1573, w=425)
