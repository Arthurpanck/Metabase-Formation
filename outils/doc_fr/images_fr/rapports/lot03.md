# Lot 03 : rapport

61 images traitées (visualisations : nombre, camembert/anneaux, tableau croisé, progression, Sankey, nuage de points,
tableau, infobulles, carte arborescente, tendance, résultats ; actions de tableau de bord).

| statut | nombre |
|---|---|
| remplacee | 54 |
| sans_texte | 4 (number, bubble-chart-example, bubble-chart-colored-series-example, scatterplot-example) |
| impossible | 3 (button-form, buttons, dashboard-filter-action : actions, base en écriture nécessaire, 2e vague) |

Contenu créé : collection « Visualisations (lot 03) » (id 8). Scripts : `scripts/lot03/` (fonctions communes dans `_commun.js`).

## Leçons
1. **Panneau des réglages sans l'en-tête** : pour que la barre latérale et le graphique commencent en haut, comme sur
   les originaux, masquer `[data-testid=app-bar]` et `[data-testid=qb-header]` avec `el.style.setProperty('display','none','important')`
   (`page.addStyleTag` est bloqué par la CSP de Metabase). Pour une question SQL, masquer aussi le bandeau
   « Cette question est écrite en SQL ». Cadrer ensuite sur `chartsettings-sidebar` + `query-visualization-root`.
2. **v65 a supprimé le titre « Options de … »** du panneau : les onglets sont Données / Affichage / Axes, et pour un
   tableau : Colonnes / Affichage / Mise en forme conditionnelle. « Afficher l'index des lignes » et « Figer les colonnes »
   sont dans **Affichage**. Les options de format (style, séparateur, préfixe…) sont dans un popover ouvert par
   `.Icon-ellipsis` à côté de la colonne (le `nth(0)` est souvent l'axe X : prendre le bon).
3. **La vue détaillée v65 est un panneau latéral**, plus une fenêtre modale. Le bouton `detail-shortcut` n'est visible
   qu'au survol : `locator.dispatchEvent('click')`. Puis `document.activeElement.blur()` pour enlever l'infobulle « Ligne précédente ».
4. **Données synthétiques en SQL** : la base d'exemple est en SQLite ; `VALUES … AS t(cols)` ne marche pas, il faut
   utiliser `SELECT 'a' AS "X", 1 AS "Y" UNION ALL SELECT …`. C'est pratique pour les animaux (camembert), le Sankey et la cascade.
5. **Dates de la base d'exemple décalées (2025-2029)** : vérifier les années réelles avec `POST /api/dataset` avant
   d'écrire des filtres `CountIf` ou des plages de dates (sinon on obtient des 0).
6. **Listes déroulantes Mantine dans les réglages** : l'option visible ne répond pas à `getByRole('option')`. Ouvrir en
   cliquant sur l'`input` (côté chevron), puis `getByText(libellé, {exact:true}).filter({visible:true}).last().click()`.
7. **Carte par région** : survoler un État précis en prenant, parmi les `path` du SVG, celui dont le centre est le plus
   proche d'un point relatif de la carte. Une fenêtre étroite (≈860 px) rapproche la légende de la carte.
8. Boutons d'un tableau de bord en édition : les icônes de la carte ne sont pas des `role=button` nommés ; utiliser
   `[aria-label="Afficher les options de visualisation"]` après un `hover()` sur la `dashcard`.

## Suggestion pour mb.js
Ajouter une aide `masquer(page, selecteurs)` (style en ligne, compatible avec la CSP) et une aide `cadrerReglages(page)`,
utiles pour presque toutes les captures de visualisation.
