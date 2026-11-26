# Infographies traduites (agent infographies_b)

Décompte : **2 `remplacee`** (`infographies_b.jsonl`).
- `cdn.metabase.com/learn/images/cheat-sheets/tableau-to-metabase-cheat-sheet.webp` (4076×3304)
- `cdn.metabase.com/learn/images/cheat-sheets/looker-to-metabase-cheat-sheet.webp` (6114×5034)

## Méthode (celle de `schemas.md`, version « grande infographie »)
- Dessin d'origine en fond à pleine résolution (logos, icônes, cadres, couleurs inchangés), textes anglais masqués,
  français réécrit en Lato locale (`polices/lato.css`). Taille et format identiques à l'original.
- `schemas/infographies/<nom>.spec.py` : une ligne par texte (zone, html français, corps, couleur, graisse, alignement).
  `schemas/infographie_b.py` détecte les pixels de texte dans chaque zone : il en tire le masque (couleur du pourtour)
  et la ligne de base, puis écrit `schemas/<nom>-cheat-sheet.html` (moteur `schemas/infographie_b.js` : blocs HTML avec
  retour à la ligne, `<b>`, `<i>`, `<u>`, contrôle de débordement).
- `node schemas/rendre_b.js <nom>.html <LOC> <échelle>` (copie de `rendre.js` qui signale les débordements ; échelle 2
  pour Tableau, 3 pour Looker, soit environ 2038 px CSS de large dans les deux cas). `APERCU=x.png` donne un aperçu.
- Hauteur de capitale mesurée sur l'original (14,5 px CSS) : il faut caler la ligne de base dessus, sinon le texte
  descend de 1 à 2 px.

## Choix de traduction
- Libellés Metabase tirés du glossaire : constructeur de requêtes, Résumer, Regrouper par, colonne personnalisée,
  Intégration, Partage public, Autorisations, Mise en cache, Analyses d'utilisation, Radiographies, + Nouveau,
  Bases de données. Noms de visualisations : Table, Courbe, Barres, Aire, Nombre, Barres horizontales, Tableau croisé
  dynamique, Entonnoir, Tendance, Jauge, Carte, Progression, Visualisation détaillée, Combiné, Cascade, Nuage de points,
  Camembert (pour « Pie/Sunburst »), Sankey. « Drill-through » devient « Exploration (drill-through) », comme dans le
  menu du site.
- Restés en anglais : la colonne Tableau / Looker du tableau de correspondance, et Worksheet, Sheets, Folders, Data Source,
  Metadata Grid, Columns/Rows, Marks Card, Show Me, Dimensions/Measures, Dashboards/Stories, Explore, Look(s), LookML,
  onglet Visualization.
- Écarts de mise en page : les libellés longs passent sur deux lignes en corps 18 à 20 (Constructeur / de requêtes,
  Tableau / de bord, Analyses / d'utilisation, cellule « Constructeur de requêtes / Question », vignettes de
  visualisation). Quelques phrases sont condensées pour garder le nombre de lignes de l'original. La ligne « Bienvenue dans
  la communauté Metabase ! » est en corps 19,5.
