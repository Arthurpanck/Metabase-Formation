# Schémas redessinés en français

Décomptes (dernière ligne par image dans `schemas.jsonl`) : **39 `remplacee`**, **10 `schema`** (gardés en anglais).

## Méthode
- Une page par image dans `outils/doc_fr/images_fr/schemas/<nom>.html`. `node rendre.js <nom>.html <LOC>` la rend
  dans Chromium à la taille exacte de l'original (échelle 1, viewport = taille en pixels), puis appelle
  `mb.capturer(page, null, LOC)` (original sauvegardé dans `/home/user/originaux_en/`) et `mb.comparer(LOC)`.
  Toutes les planches ont été regardées. Les dimensions sont identiques à celles des originaux (vérifié).
- Les 4 calendriers de semaines sont **entièrement redessinés** en HTML/SVG (`semaines.js`, couleurs et cotes
  relevées au pixel).
- Les autres images gardent **le dessin d'origine en fond** (`remplacer.js`). Seuls les textes sont masqués (fond uni,
  ou dégradé `auto` relevé sur les bords) puis réécrits en SVG. Selon l'image, des pastilles, flèches, cartouches ou
  bandes de légende sont redessinés, ou des morceaux de l'original sont recopiés.
- Polices locales dans `schemas/polices/` : Lato 400/700 (woff2 de `doc_fr/assets/docs/_astro`), Lato Black
  (`outils/montage/polices`) et Roboto Mono 400 en gras synthétique pour les schémas « permissions / intégration ».
  Liberation Sans sert pour les tableurs et pour AWS.
- Terminologie : celle des pages traduites (Usurpation d'identité, répartiteur de charge, constructeur de requêtes,
  entrepôt de données, moteur de requêtes fédérées, ETL inversé, Arrivée du visiteur / Requête signée…). On garde en
  anglais les noms de tables et de colonnes, les rôles (DB_ADMIN…), les données, SQL, PUSH/PULL/PR/CI/GIT PULL et
  les noms de produits.

## Remplacées (39)
- Calendriers : week-us, week-iso, week-instance, group-by-week-of-year (docs/latest/questions/images).
- Jointures et relations : join-types, one-to-many, one-to-one, sample-database-erd.
- Architecture : metabase-and-app-db, metabase-with-load-balancer, metabase-setup-diagram, db-diagram,
  Metabase-AWS-SI (Subnet → Sous-réseau).
- Jointures entre bases : data-warehouse, federated-query-engine, fdw, mysql-view.
- ETL : elt, etl, reverse-etl (« ETL inversé » : le sigle d'origine est remonté et « inversé » ajouté dessous).
- Analyse : correlation-r-values, correlation-simpson-paradox, funnel-steps.
- Paysage des données : row-vs-column-databases, data-stack-layers, data-stack (tour-of-metabase),
  dimensions-measures-db, dimensions-measures-spreadsheet, data-sharing-grid.
- Permissions et intégration : connection-impersonation, database-routing-diagram, row-and-column-level-security,
  locked-parameters, signed-embedding-jwt, full-app-embedding-sso.
- Applis de données : data-app-flow, data-app-flow-one-metabase.
- Git : flowchart-sync-on, flowchart-sync-off (légende reconstruite avec les icônes d'origine, pilules élargies).

## Gardées en anglais (`schema`, 10)
- sql-performance-tuning/index, view : aucun texte. explain : nœuds de plan PostgreSQL (termes techniques).
- Hors périmètre (grandes infographies) : sql-cheat-sheet, looker/powerbi/tableau-to-metabase-cheat-sheet,
  which-chart-to-use, which-map-to-use, pivot-spreadsheet-to-db.
- Non traitées car sans texte à traduire, d'après le classement des autres agents : funnel-diagram, least-squares,
  combining-data, guide-to-the-data-landscape-light, database-view, sql-union/{intersect,join,union}, metabot,
  lighthouse-illustration.

## Écarts connus
- correlation-r-values : les valeurs « r = 0.4 » gardent le point décimal (italique d'origine).
- row-vs-column-databases : les dates des petits carrés (« 1 janv. ») sont un peu plus petites que dans l'original,
  pour tenir dans les carrés. Les titres français tiennent sur deux lignes en Lato Black légèrement réduite.
- funnel-steps : le titre est raccourci en « Choisir les étapes de votre entonnoir ».
- data-app-flow : « 2. YOU MERGE, THEN PULL » devient « 2. FUSION, PUIS PULL », pour tenir entre les tracés.
- Roboto Mono n'existe qu'en 400 : son gras est synthétisé par le navigateur et reste très proche de l'original.
