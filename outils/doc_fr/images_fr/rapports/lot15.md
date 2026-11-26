# Lot 15 — rapport (port 3002)

61 images : **23 remplacées**, 30 pro, 3 tiers, 3 schémas, 2 impossibles (détail : `lot15.jsonl`).

- remplacee (23) : upload-to-collection, upload-icon, metabase-product-screenshot, static-question, in-app-embedding-wizard,
  action-buttons, additional-info, data-picker, full-data-picker, no-top-no-side, side-nav, top-nav, guest-embed-settings,
  powered-by-metabase, sharing-embed, create-a-public-link, dashboard-sharing, enable-public-sharing, public-export,
  public-link-custom-destination, see-shared-content, embedded-query-builder, embedded-sql-editor.
- pro (30) : dépendances, analyses d'utilisation, connexion en écriture, applis de données, chat IA, SDK, thèmes, SSO,
  sécurité lignes/colonnes, mapping JWT, entity_types (sidebar-without-models)…
- impossible (2) : public-embed (la fenêtre « Intégrer Metabase » à 3 choix n'existe plus en v65), embedding-hub-getting-started
  (hub d'intégration en grande partie non traduit).
- tiers : snowflake-copy-account-url, pug-and-play, custom-error. schéma : data-app-flow, data-app-flow-one-metabase, full-app-embedding-sso.

## Leçons
1. **Bouton Partager** : en v65 FR son `aria-label` est « Part » (traduction tronquée) → `page.getByLabel('Part', { exact: true })`.
   Le menu contient « Copier le lien », « Intégrer », « Inviter quelqu'un à afficher ceci », « Créer un lien public ». Cadrer le menu :
   `page.locator('[data-position]').filter({ hasText: 'Créer un lien public' })`.
2. **CSP** : `page.addStyleTag` est bloqué. Pour masquer un élément, utiliser `page.evaluate(() => el.style.visibility = 'hidden')`
   (ex. `[data-testid="app-bar"]` pour qu'une infobulle ne chevauche pas la barre du haut).
3. **Assistant d'intégration (invité)** : il est traduit, disponible en OSS, mais l'aperçu ne se charge que si `site-url` = l'URL utilisée.
   Le bouton « Accepter et activer » met `enable-embedding-modular`, `embedding-secret-key`, `show-static-embed-terms` : les remettre à `null`
   ensuite. J'ai changé `site-url` le temps d'une capture puis l'ai remis (`scripts/lot15/_siteurl.js`). Menus des paramètres :
   `page.locator('input[value="Désactivé"]')` puis `getByRole('option', { name: 'Verrouillé' | 'Modifiable' })`.
4. **Liens publics** : `POST /api/card/<id>/public_link` (ou `/dashboard/<id>/public_link`) renvoie `{uuid}` ; `/public/question/<uuid>` donne le
   rendu « intégration » avec le pied « Propulsé par Metabase ». Supprimer d'abord un lien existant si le script clique sur
   « Créer un lien public » (`DELETE …/public_link`), sinon l'option a disparu du menu.
5. **Accueil propre** : un nouvel utilisateur non admin voit « Salutations, Exemple » sans éléments récents, mais la barre latérale et les
   tuiles listent le contenu des autres agents ; je les ai masqués dans la page (`scripts/lot15/_nettoyer.js`) sans toucher aux données.
6. **Axes** : masquer les titres d'axes avec `graph.x_axis.labels_enabled` / `graph.y_axis.labels_enabled` (pas `title_enabled`).
   Renommer les séries d'une rupture booléenne SQLite : `series_settings: {'0': {title}, '1': {title}}`.
7. **Grand tableau de bord à la taille de l'original** : `mb.ouvrir({ largeur: 1300, echelle: 1668 / 1300 })` (échelle non entière) garde une
   mise en page « bureau » tout en sortant une image de la largeur de l'original.
8. Données d'exemple ici : dates 2025–2029 ; les filtres de dates fixes (`between`) sont plus sûrs que « trimestre en cours ».

Nettoyage : liens publics révoqués, collections « Croissance » et « Collection d'exemple » archivées, utilisateur « Exemple Lot15 »
désactivé, réglages d'intégration remis à leur valeur d'origine. Pour rejouer les scripts : désarchiver « Croissance » (ids dans
`scripts/lot15/ids*.json`) et relancer `_user.js`.

Suggestion pour `mb.js` : une option `masquer: [sélecteurs]` dans `capturer()` (via `evaluate`, la CSP bloquant `addStyleTag`), et un
helper `avecReglage(cle, valeur, fn)` qui remet le réglage à la fin.
