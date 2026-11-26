# Infographies (lot c) : Power BI → Metabase et pivot tableur → base

Décompte : **2 `remplacee`** (journal `infographies_c.jsonl`).

| Image | Page | Fichier |
|---|---|---|
| `cheat-sheets/powerbi-to-metabase-cheat-sheet.webp` (8152×6604) | transition-guides/powerbi-to-metabase | `schemas/powerbi-to-metabase-cheat-sheet.html` + `schemas/blocs.js` |
| `spreadsheets-to-databases/pivot-spreadsheet-to-db.webp` (3610×2460) | spreadsheets-to-databases/sheets-vs-tables | `schemas/pivot-spreadsheet-to-db.html` (gabarit `remplacer.js`) |

Rendu : `node rendre.js <nom>.html <LOC> <échelle>`, avec l'échelle 4 pour Power BI (page CSS de 2038×1651) et 2 pour le pivot (1805×1230).

## Méthode
- Même méthode que `schemas.md` : le dessin d'origine reste en fond, seuls les textes sont masqués puis réécrits.
- **Nouveau gabarit `blocs.js`** pour le texte courant : les blocs HTML reviennent à la ligne et sont positionnés par leur **ligne de base**. Un masque `'auto'` prend la couleur dominante de sa zone dans l'original.
- Chaque bloc a un nombre de lignes maximal. S'il déborde, il est réduit par pas de 0,25 px (au plus à 85 %), et les réductions sont listées dans `window.__reduits`. À la fin, une seule réduction : « Partage public » passe de 20 à 19,75 px. Les autres dépassements ont été réglés en raccourcissant le texte.
- Mesures : projection des pixels sombres (PIL) pour relever les lignes de base et les étendues, et `measureText` (canvas) pour en déduire les corps. Corps relevés : texte 20 px #5A6072, en-têtes 24 px gras blancs, libellés de graphiques 22 px #8D93A5.

## Choix de traduction
- Termes Metabase repris du glossaire : constructeur de requêtes, expression personnalisée, intégration, partage public, autorisations, mise en cache, analyses d'utilisation, radiographies, + Nouveau. Noms des graphiques : Tableau, Courbe, Barres, Aire, Nombre, Barres horizontales, Tableau croisé, Entonnoir, Tendance, Jauge, Carte, Progression, Détail, Combiné, Cascade, Nuage de points, Camembert, Sankey.
- Restent en anglais : les termes Power BI (Reports, Power Query, DAX, Report View, Table View, Model View, Field list, Fields/Visualizations/Format pane, Values, Power Query Editor), ainsi que Created_At.
- Pivot : les en-têtes de colonnes deviennent Année / Catégorie / Ventes, comme dans dimensions-measures-db. Les produits et les montants en dollars sont gardés.

## Écarts connus
- « Pie/Sunburst » devient « Camembert » : c'est le nom unique de ce graphique dans Metabase en français.
- Les libellés longs tiennent sur deux lignes en 19,5 px : Barres horizontales, Tableau croisé, Nuage de points.
- Les noms de fonctionnalités longs tiennent aussi sur deux lignes : Constructeur de requêtes, Tableau de bord, Requête native, Analyses d'utilisation.
- Le pied de l'encadré final (« Bienvenue dans la communauté Metabase ! ») est un peu décentré à droite, parce que l'icône d'origine reste à sa place.
- Le webp Power BI passe de 0,7 à 1,6 Mo, parce que les textes sont plus nets que dans l'original compressé.
