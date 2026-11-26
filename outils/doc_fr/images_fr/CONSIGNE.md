# Consigne : refaire en français les captures d'écran de la documentation traduite (`doc_fr/`)

La documentation Metabase est traduite dans `doc_fr/` (texte en français), mais les images sont restées celles de
l'original : l'interface y est **en anglais**. Ton travail : pour chaque image de ton lot, refaire **la même capture**
dans un vrai Metabase **en français** (v65, comme la documentation), et écraser l'image dans `doc_fr/assets/`.
Pas de retouche d'image : on rejoue l'écran pour de vrai.

## Ton matériel
- **Ton lot** : `outils/doc_fr/images_fr/lots/lotNN.json` — liste de `{loc, w, h, frames, alt, pages}`.
  `loc` = chemin de l'image sous `doc_fr/assets/` ; `alt` = texte alternatif déjà traduit ; `pages` = pages HTML de
  `doc_fr/` qui l'affichent (lis le passage autour de l'image, `grep -n "<nom du fichier>" doc_fr/<page>`, pour
  comprendre ce qu'elle montre et quels noms français la page utilise).
- **Ton Metabase** : `MB_BASE` (indiqué dans ta mission), admin déjà connecté par la bibliothèque, langue française,
  base d'exemple *Sample Database* analysée (tables ORDERS=2, PEOPLE=1, PRODUCTS=3, REVIEWS=4, ACCOUNTS=6,
  ANALYTIC_EVENTS=7, FEEDBACK=5, INVOICES=8 ; champs : ORDERS.ID 9, USER_ID 11, PRODUCT_ID 14, SUBTOTAL 10, TAX 6,
  TOTAL 5, DISCOUNT 3, CREATED_AT 13, QUANTITY 2 ; PRODUCTS.ID 8, TITLE 17, CATEGORY 18, VENDOR 34, PRICE 44, RATING 16,
  CREATED_AT 63, EAN 15 ; PEOPLE.ID 4, NAME 48, CITY 53, STATE 1, SOURCE 30, BIRTH_DATE 12, CREATED_AT 50, LATITUDE 52,
  LONGITUDE 58, EMAIL 7, ZIP 61 ; REVIEWS.ID 59, PRODUCT_ID 65, REVIEWER 67, RATING 19, BODY 69, CREATED_AT 55).
  SMTP factice configuré (les abonnements / alertes e-mail sont disponibles). Édition **open source** : les fonctions
  payantes (Pro/Enterprise) affichent « Passer à Pro » ou n'existent pas.
- **La bibliothèque** `outils/doc_fr/images_fr/mb.js` (ne la modifie pas ; note tes suggestions dans ton rapport) :

```js
// outils/doc_fr/images_fr/scripts/lotNN/<nom-de-l-image>.js   — lancer : MB_BASE=http://localhost:300X node <script>
const mb = require('../../mb.js');
const LOC = 'docs/latest/questions/images/xxx.png';
(async () => {
  const card = await mb.api('POST', '/card', { name: 'Commandes par catégorie', display: 'bar', visualization_settings: {},
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']],
      breakout: [['field', 18, { 'source-field': 14 }]] } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });   // échelle 2 par défaut (comme les originaux)
  await page.goto(mb.url(`/question/${card.id}`));
  await mb.attendre(page);                      // réseau calme + plus d'indicateur de chargement
  await page.getByRole('button', { name: 'Visualisation' }).click();   // libellés FR réels de l'écran
  await mb.capturer(page, page.getByTestId('chart-type-sidebar'), LOC, { marge: 8 });  // Locator, {x,y,width,height} ou null (fenêtre)
  console.log(mb.comparer(LOC));                // planche original | nouvelle → la REGARDER avec Read
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
```
  - `mb.api(méthode, chemin, corps)` : API REST de Metabase avec la session admin (créer cartes, tableaux de bord,
    collections, segments, métriques, réglages…). Les requêtes MBQL « legacy » (`source-table`, `field`) sont acceptées.
  - `mb.capturer()` sauvegarde d'abord l'original anglais dans `/home/user/originaux_en/` (une seule fois) puis écrase
    `doc_fr/assets/<loc>` au **même format** (png/webp/jpg). `mb.restaurer(LOC)` remet l'original si ton résultat est
    moins bon que rien.
  - `mb.journal(lot, loc, statut, note)` : **une ligne par image traitée**, obligatoire (voir statuts plus bas).
  - Le navigateur n'a accès qu'à Metabase (le reste est bloqué : pas de tuiles de carte en ligne, pas de suivi).

## Pour chaque image, dans l'ordre du lot
1. **Regarder l'original** (`Read doc_fr/assets/<loc>`) et lire le passage de la page qui l'utilise.
2. **Décider** (une ligne de journal par image, même pour celles qu'on garde) :
   | statut | quand |
   |---|---|
   | `remplacee` | capture refaite en français, vérifiée sur la planche |
   | `sans_texte` | aucun texte d'interface anglais visible (seulement des données, des noms de tables/colonnes de la base d'exemple, un graphique sans libellé) : on garde |
   | `schema` | schéma, illustration, dessin, tableau d'exemple qui n'est pas un écran Metabase : on garde (note en une ligne ce qu'il faudrait traduire) |
   | `tiers` | écran d'un autre produit (Slack, Google, AWS, terminal, IDE, éditeur de code, navigateur, tableur…) : on garde |
   | `pro` | fonction payante absente de l'édition open source (« Passer à Pro », jeton requis, Metabase Cloud…) : on garde |
   | `gif` | GIF animé (`frames` > 1) : on garde |
   | `impossible` | essayé, pas reproductible fidèlement (dis pourquoi) : on garde l'original |
3. **Si c'est un écran Metabase reproductible : le refaire.** Script `scripts/lotNN/<nom>.js`, lancé, puis **regarder la
   planche** `mb.comparer(LOC)` avec Read. Corriger (2 à 3 essais au plus), puis journaliser `remplacee`.

## Règles de fidélité
- **Même écran, même état, même cadrage** : même partie de l'interface (recadrer sur le composant comme l'original :
  menu ouvert, barre latérale, fenêtre modale, carte du tableau de bord…), mêmes données (tables, colonnes, filtres,
  regroupements, type de graphique), même menu déroulé ou même survol, proportions proches de l'original.
  Taille : vise une zone capturée d'environ `w/2 × h/2` pixels CSS (l'échelle 2 donne alors une image de la taille de
  l'original). Metabase est réactif : sous ~1280 px de large, l'éditeur passe en colonnes empilées ; prends une fenêtre
  assez large puis recadre.
- **Interface actuelle (v65)** : si l'écran a changé depuis la capture d'origine, montre l'écran actuel équivalent
  (même fonction, même intention). Ne pas inventer un écran qui n'existe pas.
- **Aucun texte d'interface anglais** dans la nouvelle image. Restent en anglais, normalement : les noms de tables et de
  colonnes de la base d'exemple (Orders, Product ID, Created At…) tels que Metabase FR les affiche, les données, le SQL.
- **Contenu créé par l'utilisateur** (noms de questions, tableaux de bord, collections, cartes de texte, segments,
  personnes, groupes) : **en français**, de préférence avec le nom que la page traduite emploie dans son texte ou son
  `alt` (grep la page). Exemple : « Orders by product category » → « Commandes par catégorie de produit ».
- **Annotations de l'original** (cadre, flèche, surlignage ajoutés par l'auteur) : reproduis-les si elles portent
  l'information, en injectant un élément positionné dans la page (`page.evaluate`) avant la capture ; sinon ignore-les.
- Les originaux « Learn » ont parfois un fond, une ombre ou une fenêtre de navigateur autour de l'écran : pas
  obligatoire, la capture de l'écran suffit.
- Données : la base d'exemple donne des chiffres un peu différents de l'original selon la date : sans importance.
- Si le résultat est **moins lisible ou moins juste** que l'original anglais, `mb.restaurer(LOC)` et statut `impossible`.

## Vivre avec les autres agents (16 agents, 3 instances)
- D'autres agents utilisent la **même instance** que toi. Range ce que tu crées dans **ta collection** (crée-la :
  `POST /api/collection {name: "<nom français adapté>", parent_id: null}`) sauf si l'écran montre « Nos analyses ».
  Si une capture montre une liste (accueil, collection racine, recherche) polluée par le contenu des autres, crée une
  collection dédiée et capture-la, ou archive après coup ce que tu as créé.
- **Ne change jamais** la langue (`site-locale`, langue de l'utilisateur), le mot de passe ou le compte admin, ni la
  configuration e-mail. Tu peux changer d'autres réglages pour une capture (ex. intégration, partage public) : remets-les
  comme avant ensuite. Pour un compte non admin, crée **ton** utilisateur (`POST /api/user`) et ouvre une session pour
  lui (`POST /api/session`, puis `mb.ouvrir({ sessionId })`).
- Ne supprime pas le contenu des autres. Ne fais **aucun commit git**. N'écris que dans `scripts/lotNN/`,
  `rapports/lotNN.*` et les images de ton lot dans `doc_fr/assets/`.

## Rythme
- Environ **5 minutes par image** au plus. Une image qui résiste : `impossible` avec la raison, et passe à la suivante.
  Juger vite les images à garder (`sans_texte`, `schema`, `tiers`, `pro`, `gif`).
- Heure limite indiquée dans ta mission : à l'heure dite, arrête-toi proprement (aucune image à moitié écrasée).
- À la fin : `outils/doc_fr/images_fr/rapports/lotNN.md`, **court** : décomptes par statut, et 3 à 8 leçons utiles
  (sélecteurs, URL, appels d'API, pièges de Metabase v65) pour les autres agents. Ta réponse finale : les décomptes et
  ces leçons.

## Astuces Metabase v65
- Ouvrir l'éditeur d'une question : `/question/<id>/notebook` ; une question non enregistrée :
  `/question#` + base64(JSON `{dataset_query, display, visualization_settings}`).
- Tableau de bord : `POST /api/dashboard {name, collection_id}` puis `PUT /api/dashboard/<id>` avec
  `dashcards: [{id: -1, card_id, row, col, size_x, size_y, parameter_mappings: [], visualization_settings: {}}]` et
  `parameters: [...]`. Grille de 24 colonnes.
- Les fenêtres d'accueil « Vous pouvez tester des questions enregistrées » sont déjà marquées vues pour l'admin ; pour un
  nouvel utilisateur : `PUT /api/user/<id>/modal/qbnewb` et `.../datasetnewb`.
- Pour trouver un libellé français : `python3 outils/i18n/glossaire.py chercher "Summarize"` ou regarder l'écran.
- Menus et popovers : ils sont rendus dans un portail à la fin du `body` ; `page.getByRole('menu'|'dialog'|'listbox')`
  ou `page.locator('[data-position]')` ; pour cadrer un menu avec le bouton qui l'ouvre, calcule l'union des deux
  `boundingBox()` et passe un `{x, y, width, height}`.
- Survol pour une infobulle : `locator.hover()` puis `page.waitForTimeout(500)`.
