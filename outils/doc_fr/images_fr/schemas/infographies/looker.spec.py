# Spécification de looker-to-metabase-cheat-sheet (coordonnées CSS = pixels natifs / 3 ; même gabarit que celle de Tableau)
IMG = 'cdn.metabase.com/learn/images/cheat-sheets/looker-to-metabase-cheat-sheet.webp'
ECH = 3
C = '#5A6072'; L = '#4C5773'; V = '#8D93A5'; B = '#fff'
ITEMS = []
def it(**k): ITEMS.append(k)
# --- barres sombres : texte centré, blanc, gras
for (x0, x1, y, t) in [(40, 600, 268, 'Comment ça s’appelle dans Metabase&nbsp;?'), (40, 600, 826, 'En quoi le flux de travail diffère-t-il&nbsp;?'),
                       (40, 600, 1222, 'Comment parcourir les données&nbsp;?'), (680, 1360, 115, 'Fonctionnalités de Metabase'),
                       (680, 1360, 1144, 'Modélisation des données'), (1440, 2000, 116, 'Comment créer des visualisations&nbsp;?'),
                       (1440, 2000, 791, 'Visualisations de données dans Metabase')]:
    it(r=(x0, y, x1, y + 40), t=t, s=24, so=24.5, c=B, p=700, al='center', x=x0 - 6, w=x1 - x0 + 12, pad=4)
# titre
it(r=(40, 120, 600, 232), t='Comment utiliser Metabase<br>quand on connaît Looker&nbsp;?', s=34, so=28.6, c=B, p=700, al='center', x=34, w=572, lh=40, pad=5)
# bandeaux gris (Looker / Metabase / Administration inchangés)
it(r=(680, 175, 1360, 205), t='Requêtes', s=20.5, so=20.3, c=C, p=700, al='center', x=674, w=690)
it(r=(680, 608, 1360, 641), t='Organisation et partage', s=20.5, so=20.3, c=C, p=700, al='center', x=674, w=690)
# --- tableau des correspondances (colonne Metabase ; colonne Looker inchangée)
fr = ['Question', 'Constructeur de requêtes', 'Collections', 'Colonnes personnalisées', 'Carte', 'Table', 'Autorisations', 'Alertes et abonnements', 'Exploration (drill-through)']
for i, t in enumerate(fr):
    y = 385 + 46 * i
    it(r=(326, y + 6, 600, y + 40), t=t, s=20.5, so=20.3, c=C, p=700, w=272)
# --- paragraphes du flux de travail
it(r=(40, 938, 600, 1030), t='Vous modélisez vos données en <b>LookML</b>, puis vous construisez vos requêtes dans un Explore et enregistrez les résultats en Looks, à ranger dans des dossiers et à ajouter à des Dashboards.', s=20.5, so=20.3, lh=30, w=548)
it(r=(40, 1094, 600, 1186), t='Vous agrégez vos données dans le <b>constructeur de requêtes</b> et enregistrez le résultat en questions, à ranger dans des collections ou directement dans des tableaux de bord.', s=20.5, so=20.3, lh=30, w=548)
# --- parcourir les données (numéros d'origine conservés)
for (y0, y1, t) in [(1338, 1366, 'Ouvrez un <b>Explore</b> depuis le menu.'), (1370, 1398, 'Choisissez un Explore pour voir ses champs.'),
                    (1402, 1430, 'Cliquez sur un champ pour voir ses métadonnées LookML.'),
                    (1501, 1529, 'Ouvrez <b>Bases de données</b> dans la barre latérale.'), (1536, 1565, 'Choisissez votre base pour voir la liste de ses tables.'),
                    (1571, 1633, 'Cliquez sur le nom de la table pour voir ses données, ou sur l’icône de livre pour voir et modifier ses métadonnées.')]:
    it(r=(71, y0, 600, y1), t=t, s=20.5, so=20.3, lh=35, x=74.5, w=525)
# --- fonctionnalités : libellés (icônes conservées) et descriptions
feat = [(220, 278, 'Constructeur<br>de requêtes', 'Au lieu de l’<b>Explore</b> de Looker, le constructeur de requêtes crée vos requêtes visuellement.'),
        (283, 343, 'Questions', 'Une requête enregistrée et ses résultats, affichés sous forme de tableau et de graphique.'),
        (349, 409, 'Modèle', 'Une requête enregistrée et réutilisable, point de départ d’analyses plus détaillées.'),
        (416, 472, 'Métriques', 'Des calculs prédéfinis pour des mesures cohérentes et réutilisables.'),
        (481, 541, 'Tableau<br>de bord', 'Des questions organisées en onglets sur une seule page.'),
        (550, 582, 'Éditeur SQL', 'Un éditeur intégré pour écrire et exécuter des requêtes SQL.'),
        (652, 710, 'Collections', 'Des dossiers avec autorisations où ranger vos tableaux de bord, questions, modèles et métriques.'),
        (722, 751, 'Intégration', 'Intégrez vos tableaux de bord à des sites externes.'),
        (760, 793, 'Partage public', 'Créez un lien public vers vos tableaux de bord.'),
        (802, 856, 'Autorisations', 'Contrôlez qui peut voir, modifier et utiliser quelles données et collections.'),
        (927, 987, 'Mise en cache', 'Stocke temporairement les résultats pour accélérer les requêtes répétées.'),
        (993, 1053, 'Analyses<br>d’utilisation', 'Suivez l’activité dans Metabase pour voir comment chacun utilise les données.'),
        (1061, 1119, 'Radiographies', 'Génère automatiquement des analyses pour repérer motifs et tendances dans vos données.')]
for (y0, y1, lab, desc) in feat:
    n = lab.count('<br>')
    it(r=(701, y0, 849, min(y1, y0 + 32)), t=lab, s=20 if n else 20.5, so=20.3, c=L, p=700, lh=21, x=704, w=148, dy=(-3 if n else 0))
    it(r=(850, y0, 1362, y1), t=desc, s=20.5, so=20.3, lh=30, x=853, w=505)
# --- modélisation des données
it(r=(680, 1262, 1360, 1398), t='Dans Looker, la structure de vos données se définit en <b>LookML</b>&nbsp;: une couche sémantique où l’on écrit du code pour définir dimensions, mesures, jointures et tables dérivées. LookML demande des compétences techniques, car c’est un langage de modélisation spécifique.', s=20.5, so=20.3, lh=35, w=662)
it(r=(680, 1470, 1360, 1606), t='Pas de langage de modélisation à part comme LookML&nbsp;: Metabase se connecte directement à votre base et détecte automatiquement tables et champs. Vous créez vos requêtes avec le <b>constructeur de requêtes</b> ou l’<b>éditeur SQL</b>, et vos calculs dans chaque question.', s=20.5, so=20.3, lh=35, w=662)
# --- créer des visualisations : listes (numéros conservés)
for (y0, y1, t) in [(235, 263, 'Ouvrez un nouvel <b>Explore</b> et construisez votre requête.'), (270, 298, 'Exécutez la requête et ouvrez l’onglet Visualization.'),
                    (305, 333, 'Choisissez une visualisation, réglez-la si besoin.'),
                    (340, 400, 'Enregistrez votre requête en <b>Look</b> et ajoutez-la à un Dashboard ou à un dossier.'),
                    (478, 506, 'Nouvelle question&nbsp;: cliquez sur <b>+ Nouveau</b>, puis <b>Question</b>.'),
                    (513, 576, 'Choisissez une table de votre base, ou partez d’une question ou d’un modèle existant.'),
                    (583, 646, 'Dans le constructeur de requêtes, <b>filtrez</b>, <b>résumez</b> vos données et <b>regroupez-les</b> par colonne.'),
                    (653, 716, 'Metabase propose une visualisation adaptée à votre requête&nbsp;; changez-la avec le bouton Visualisation.'),
                    (723, 751, 'Enregistrez-la dans un tableau de bord ou une collection.')]:
    it(r=(1469, y0, 2002, y1), t=t, s=20.5, so=20.3, lh=35, x=1472.5, w=528)
# --- vignettes de visualisations (libellés centrés sous les icônes)
cx = [1474, 1594.5, 1715, 1835.5, 1955.5]
bases = {911: 916.7, 1043: 1048.3, 1175: 1180, 1306: 1311.7}
rows = [(911, 938, ['Table', 'Courbe', 'Barres', 'Aire', 'Nombre']),
        (1043, 1073, ['Barres<br>horizontales', 'Tableau croisé<br>dynamique', 'Entonnoir', 'Tendance', 'Jauge']),
        (1175, 1205, ['Carte', 'Progression', 'Visualisation<br>détaillée', 'Combiné', 'Cascade']),
        (1306, 1336, ['Nuage<br>de points', 'Camembert', 'Sankey'])]
for (y0, y1, labs) in rows:
    for j, t in enumerate(labs):
        last = y0 == 1306
        x0 = cx[j] - 60 if not (last and j == 1) else 1530; x1 = cx[j] + 60 if not (last and j == 1) else 1675
        if last and j == 2: x0, x1 = 1680, 1760
        it(r=(x0, y0, x1, y1), t=t, s=18.5 if '<br>' in t else 20.5, base=bases[y0] + 15.6, c=V, al='center', x=cx[j] - 70 if not (last and j == 1) else 1532.5, w=140, lh=21, pad=3)
# --- encadré final
it(r=(1440, 1396, 2000, 1428), t='Prêt à vous lancer avec Metabase&nbsp;?', s=24, so=24.5, c=B, p=700, al='center', x=1432, w=572)
it(r=(1440, 1438, 2000, 1468), t='Pour démarrer vite, lisez notre guide <b><u>Bien démarrer</u></b>.', s=20, so=20.3, c=B, al='center', x=1432, w=572)
it(r=(1440, 1474, 2000, 1504), t='Pour en savoir plus, consultez notre <b><u>documentation</u></b>.', s=20, so=20.3, c=B, al='center', x=1432, w=572)
it(r=(1568, 1520, 2000, 1558), t='Bienvenue dans la communauté Metabase&nbsp;!', s=19.5, so=20.3, c=B, p=700, x=1573, w=425)
