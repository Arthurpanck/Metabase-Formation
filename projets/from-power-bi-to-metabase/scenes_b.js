/**
 * « From Power BI to Metabase » (040) — PARTIE B : 207,93 → 344,1 s de l'original, rejouée dans Metabase 0.65.6.1 en français.
 * Chaque t = instant de l'action dans la vidéo d'origine (storyboard.actions, vérifiés à 4 i/s : t_arrivee / t_clic).
 * clickAt(t, …) / hoverAt(t, …) : le curseur ARRIVE sur la cible à t (le mouvement commence à t - dur).
 *   207,93 → 234,2  carte « How to select and customize a visualization » + Power BI n°3 : fenêtre invisible ; mise en place
 *                   sous la carte : question enregistrée « Somme du total par catégorie » (API, collection personnelle du compte
 *                   neuf) puis sa version modifiée ouverte (« Démarré depuis … ») : Somme de Total par Products → Category, barres.
 *   234,2 → 259,07  M3 : Visualisation → Barres horizontales → engrenage → Options : série « … » → Mise en forme → Style de
 *                   séparateur « 100 000,00 » ; Affichage → valeurs sur les points ; Axes → libellé « Catégorie » ; Terminé.
 *   259,07 → 285,37 carte « Calculations » + Power BI n°4 : mise en place du notebook Orders (aperçu ouvert, étapes vides
 *                   « Colonne personnalisée » et « Résumer », comme l'original).
 *   285,37 → 344,1  M4 : colonne personnalisée « Prix unitaire » = [Subtotal] / [Quantity], aperçu ; Résumer → Expression
 *                   personnalisée, navigateur de fonctions, Share([Total] > 50) « Part des commandes > 50 » → 76,54 % ;
 *                   Résumer (barre latérale) → regrouper par Product → Category → barres.
 * b_amorce (sans tempo, SUPPRIMÉE à la fusion) : accueil, puis recaler(207.93).  Détails, écarts, état final : NOTES_B.md.
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, log, moveTo, box } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;
  const api = async (m, p, data) => {
    const r = await P().request.fetch(BASE + '/api' + p, { method: m, data });
    if (!r.ok()) throw new Error(`${m} ${p} -> ${r.status()}`);
    return r.json().catch(() => null);
  };
  // ancres calées sur la grille 30 i/s autour d'une coupe (PIEGES v22, v31)
  const grille = (t) => { const k = Math.ceil(t * 30 - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
  /** arrivée à tA (déplacement de durée o.dur), clic à tC sans bouger (l'original marque un temps sur la cible) */
  async function arriverCliquer(tA, tC, loc, o = {}) {
    await hoverAt(tA, loc, o);
    await clickAt(tC, loc, { ...o, dur: Math.max(0.03, Math.min(0.1, tC - tA)) });
  }
  /** molette en douceur (n crans répartis sur dur s) au point courant du curseur */
  async function molette(t, dy, dur = 0.6, n = 8) {
    await at(t); anchor(t);
    for (let i = 0; i < n; i++) { await P().mouse.wheel(0, dy / n); await sleep(M.DEBUG ? 20 : (dur * 1000) / n); }
    await sleep(250); anchor(t + dur);
  }
  /** frappe régulière de txt entre t0 et t1 (champ de formulaire : pas d'Échap, PIEGES v6) */
  async function taper(t0, t1, txt) {
    await at(t0); anchor(t0);
    const pas = (t1 - t0) / Math.max(1, txt.length - 1);
    for (let i = 0; i < txt.length; i++) { await at(t0 + i * pas); await P().keyboard.type(txt[i]); }
    anchor(t1);
  }
  const pop = () => P().getByRole('dialog').filter({ visible: true }).last();
  /** liste d'autocomplétion de l'éditeur d'expression ouverte après un collage : Échap la ferme sans fermer l'éditeur */
  async function sansAutocompletion() {
    await sleep(300);
    if (await P().getByRole('listbox').filter({ visible: true }).count()) { log('autocomplétion fermée (Échap)'); await P().keyboard.press('Escape'); }
  }

  // ---- requête de départ de M3 (= question de la partie A) : Orders ⨝ Products, Created At 3 derniers mois ----
  async function requeteM3() {
    const meta = await api('GET', '/database/1/metadata');
    const t = (n) => meta.tables.find((x) => x.name === n);
    const f = (tn, fn) => t(tn).fields.find((x) => x.name === fn).id;
    return { database: 1, type: 'query', query: {
      'source-table': t('ORDERS').id,
      joins: [{ alias: 'Products', 'source-table': t('PRODUCTS').id, fields: 'all', strategy: 'left-join',
        condition: ['=', ['field', f('ORDERS', 'PRODUCT_ID'), null], ['field', f('PRODUCTS', 'ID'), { 'join-alias': 'Products' }]] }],
      filter: ['time-interval', ['field', f('ORDERS', 'CREATED_AT'), null], -3, 'month'],
      aggregation: [['sum', ['field', f('ORDERS', 'TOTAL'), null]]],
      breakout: [['field', f('PRODUCTS', 'CATEGORY'), { 'join-alias': 'Products' }]],
    }, ordersId: t('ORDERS').id };
  }

  // ---- éléments M3 ----
  const boutonVisu = () => P().getByText('Visualisation', { exact: true }).last();
  const tuileHoriz = () => P().getByRole('option', { name: /Barres horizontales/ });
  const serie = () => P().getByRole('button', { name: /Somme de Total ellipsis icon/ }).getByRole('button', { name: 'ellipsis icon' });
  const onglet = (n) => P().getByRole('tab', { name: n, exact: true });
  const termine = () => P().getByRole('button', { name: 'Terminé', exact: true }).filter({ visible: true }).last();
  // ---- éléments M4 ----
  const etapeCC = () => P().getByText('Colonne personnalisée', { exact: true }).filter({ visible: true }).first()
    .locator('xpath=ancestor::*[.//*[@aria-label="add icon"]][1]');
  const editeur = () => P().locator('.cm-content').filter({ visible: true }).last();
  const NOM_CC = 'Prix unitaire';
  const NOM_AGG = 'Part des commandes > 50';   // « High value orders share » ; ce nom garde les barres VERTES de l'original (couleur = hachage du nom)

  return {
    // =================================================================================================================
    // mise en place autonome (SUPPRIMÉE à la fusion : la partie A laisse le tableau de bord à l'écran)
    async b_amorce() {
      const page = P();
      await page.goto(BASE + '/');
      await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
      await sleep(500);
      M.recaler(207.93); anchor(207.93);
    },

    // =================================================================================================================
    // 207,93 → 234,2 : carte + Power BI n°3 (fenêtre invisible). Sous la carte (pleine à 208,167) : question enregistrée
    // « Somme du total par catégorie » créée par l'API (compte neuf, collection personnelle : --reset la supprime), puis sa
    // version modifiée (affichage en barres) ouverte → en-tête « Démarré depuis Somme du total par catégorie » de l'original.
    async b_vers_m3() {
      const page = P();
      page.on('dialog', (d) => d.accept().catch(() => {}));   // tableau de bord de la partie A en édition : quitter
      const [a, b] = grille(208.3);
      await at(a); anchor(a);
      const q = await requeteM3();
      const ordersId = q.ordersId; delete q.ordersId;
      const moi = await api('GET', '/user/current');
      const carte = await api('POST', '/card', { name: 'Somme du total par catégorie', display: 'table', visualization_settings: {},
        dataset_query: q, collection_id: moi.personal_collection_id });
      log('question source', carte.id, 'Orders', ordersId);
      const adhoc = { dataset_query: q, display: 'bar', displayIsLocked: true, visualization_settings: {}, original_card_id: carte.id };
      await page.goto(BASE + '/question#' + Buffer.from(JSON.stringify(adhoc)).toString('base64'));
      await page.getByText('Démarré depuis').first().waitFor({ timeout: 30000 });
      await page.getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 30000 });
      // pastille du filtre masquée (original : « Filter 1 » sans pastille)
      const masquer = page.getByRole('button', { name: 'Masquer les filtres' });
      if (await masquer.isVisible().catch(() => false)) await masquer.dispatchEvent('click');
      await page.getByText(/Created At est dans/).first().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('pastille de filtre visible'));
      anchor(b);
      // curseur au repos (original : bas gauche, juste sous la fenêtre ; 234,8 → 237,4), pas d'infobulle
      await moveTo(240, 824, 0.3);
      await sleep(800);
      await at(234.2); anchor(234.2);
      await shot('m3_depart');
    },

    // =================================================================================================================
    // 234,2 → 259,07 — « … just press on the Visualization button, and then you can choose a different one … »
    async b_m3_type() {
      const page = P();
      await arriverCliquer(237.6, 238.1, boutonVisu(), { dur: 0.6, ox: 0.4 });
      await tuileHoriz().waitFor({ timeout: 15000 });
      await sleep(200); anchor(238.55);
      await shot('liste_types');
      // 238,55 → 242,85 : curseur immobile en bas à gauche (sur « Terminé » dans l'original) ; arrivée sur Barres horizontales
      // à 243,55, clic à 243,8 (QA : l'original bascule à 243,9 ; le storyboard donnait 244,45)
      await arriverCliquer(243.55, 243.8, tuileHoriz().getByRole('button', { name: 'horizontal_bar icon' }), { dur: 0.7 });
      await page.waitForFunction(() => !!document.querySelector('[aria-selected="true"]') &&
        /Barres horizontales/.test(document.querySelector('[role=option][aria-selected="true"]')?.innerText || ''), null, { timeout: 15000 }).catch(() => log('sélection Barres horizontales non vue'));
      await sleep(300); anchor(243.9);
      await shot('barres_horizontales');
      // « … press on the gear icon … » : engrenage de la tuile sélectionnée
      const roue = tuileHoriz().getByRole('button', { name: 'gear icon' });
      await arriverCliquer(246.9, 247.2, roue, { dur: 0.6 });
      await onglet('Données').waitFor({ timeout: 15000 });
      await sleep(200); anchor(247.55);
      await shot('options');
    },

    // « … edit the data display, for example, the number formatting. » : série → Mise en forme → Style de séparateur
    async b_m3_format() {
      const page = P();
      await arriverCliquer(249.3, 249.45, serie(), { dur: 0.8 });
      const ongletFmt = page.getByRole('dialog').filter({ visible: true }).getByRole('tab', { name: 'Mise en forme' });
      await ongletFmt.waitFor({ timeout: 15000 });
      await sleep(150); anchor(249.8);
      await clickAt(250.0, ongletFmt, { dur: 0.25 });
      const sep = page.getByLabel(/Style de séparateur/).filter({ visible: true }).first();
      await sep.waitFor({ timeout: 15000 });
      await sleep(150); anchor(250.3);
      await shot('mise_en_forme');
      await arriverCliquer(250.7, 250.75, sep, { dur: 0.5, ox: 0.6 });
      const opt = page.getByRole('option', { name: /^100\s000,00$/ }).filter({ visible: true }).first();
      await opt.waitFor({ timeout: 10000 });
      await shot('separateurs');
      await arriverCliquer(251.7, 252.0, opt, { dur: 0.6, ox: 0.3 });
      await page.waitForFunction(() => [...document.querySelectorAll('input')].some((i) => /^100\s000,00$/.test(i.value)), null, { timeout: 10000 })
        .catch(() => log('séparateur non vu'));
      await sleep(200); anchor(252.3);
      await shot('separateur_choisi');
    },

    // « Also, you can change the labels and other settings … » : Affichage (valeurs), Axes (libellé), Terminé
    async b_m3_libelles() {
      const page = P();
      // un clic sur l'onglet ferme la fenêtre de mise en forme ET change d'onglet (comme l'original)
      await clickAt(252.85, onglet('Affichage'), { dur: 0.6 });
      const sw = page.getByRole('switch', { name: 'Afficher les valeurs sur les points de données' });
      if (!(await sw.isVisible().catch(() => false)) && await page.getByRole('dialog').filter({ visible: true }).count()) {
        log('onglet Affichage : 2e clic'); await onglet('Affichage').click();
      }
      await sw.waitFor({ state: 'attached', timeout: 10000 });
      await sleep(200); anchor(253.2);
      await shot('affichage');
      const piste = sw.locator('xpath=..').locator('[class*="track"]').first();
      const cible = (await piste.count()) ? piste : sw;
      await clickAt(253.6, cible, { dur: 0.4 });
      await page.getByRole('button', { name: 'Complet', exact: true }).waitFor({ timeout: 10000 }).catch(() => log('« Complet » non vu'));
      await sleep(150); anchor(253.8);
      await shot('valeurs');
      await hoverAt(254.0, null, { xy: { x: 300, y: 395 }, dur: 0.2 });   // l'original s'écarte un instant (Stack - 100%)
      await clickAt(254.3, onglet('Axes'), { dur: 0.3 });
      const lib = page.getByRole('textbox', { name: 'Libellé' }).first();
      await lib.waitFor({ timeout: 10000 });
      await sleep(200); anchor(254.6);
      await shot('axes');
      // sélection du texte « Products → Category » à la souris (de droite à gauche, 255,0 → 255,45)
      const bl = await box(lib, 0, 0.5);
      const fin = await lib.evaluate((e) => {
        const c = document.createElement('canvas').getContext('2d'); const s = getComputedStyle(e);
        c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
        return parseFloat(s.paddingLeft) + c.measureText(e.value).width;
      });
      const xd = bl.x + fin + 4, xg = bl.x + 8;
      await hoverAt(254.95, null, { xy: { x: xd, y: bl.y }, dur: 0.4 });
      await at(255.0); anchor(255.0);
      await page.mouse.down(); await sleep(60);
      await moveTo(xg, bl.y, M.DEBUG ? 0.05 : 0.4);
      await page.mouse.up();
      const sel = await lib.evaluate((e) => [e.selectionStart, e.selectionEnd, e.value.length]);
      if (!(sel[0] === 0 && sel[1] === sel[2])) { log('sélection incomplète', sel.join(',')); await lib.selectText(); }
      anchor(255.45);
      await moveTo(xg - 20, bl.y + 22, M.DEBUG ? 0.05 : 0.3);   // la flèche s'écarte du texte (original 255,5)
      await taper(255.85, 256.25, 'Catégorie');
      await page.getByText('Catégorie', { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 5000 }).catch(() => log('titre d\'axe non vu'));
      await shot('libelle');
      // 256,5 → 256,9 : survol de « Afficher les lignes et les graduations »
      await hoverAt(256.6, page.getByRole('textbox', { name: 'Afficher les lignes et les graduations' }).first(), { dur: 0.35, ox: 0.25 });
      await arriverCliquer(257.3, 257.5, termine(), { dur: 0.5, ox: 0.45 });
      await page.getByRole('tab', { name: 'Axes' }).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => log('panneau toujours ouvert'));
      await sleep(200); anchor(257.8);
      await shot('m3_fin');
      // 258,3 → 259,0 : le curseur descend vers le bas gauche
      await hoverAt(259.0, null, { xy: { x: 300, y: 760 }, dur: 0.7 });
    },

    // =================================================================================================================
    // 259,07 → 285,37 : carte « Calculations » + Power BI n°4 (fenêtre invisible). Notebook d'une nouvelle question sur Orders,
    // aperçu des données ouvert, étapes vides « Colonne personnalisée » et « Résumer » (état de l'original à 285,4).
    async b_vers_m4() {
      const page = P();
      const [a, b] = grille(259.8);
      await at(a); anchor(a);
      const meta = await api('GET', '/database/1/metadata');
      const orders = meta.tables.find((x) => x.name === 'ORDERS').id;
      const nb = { dataset_query: { database: 1, type: 'query', query: { 'source-table': orders } }, display: 'table', visualization_settings: {} };
      await page.goto(BASE + '/question/notebook#' + Buffer.from(JSON.stringify(nb)).toString('base64'));
      const actionCC = page.getByRole('button', { name: 'Colonne personnalisée' });
      await actionCC.waitFor({ timeout: 30000 });
      await actionCC.click(); await editeur().waitFor({ timeout: 10000 });
      await page.keyboard.press('Escape');
      await etapeCC().waitFor({ timeout: 10000 });
      await page.getByRole('button', { name: 'Résumer' }).last().click();
      await page.getByText('Expression personnalisée').first().waitFor({ timeout: 10000 });
      await page.keyboard.press('Escape');
      await page.getByText('Choisissez une fonction ou une métrique').first().waitFor({ timeout: 10000 });
      await page.getByRole('button', { name: 'play icon' }).first().click();
      await page.getByText('Aperçu', { exact: true }).first().waitFor({ timeout: 15000 });
      await page.getByText('Hudson Borer').first().waitFor({ timeout: 30000 });
      await page.evaluate(() => window.scrollTo(0, 0));
      anchor(b);
      // curseur au repos (original : bas du cadre, au milieu ; 285,9 → 293,9)
      await moveTo(830, 755, 0.3);
      await sleep(800);
      await at(285.37); anchor(285.37);
      await shot('m4_depart');
    },

    // 285,37 → 306,8 — « … custom expressions … custom column … item price per unit … divide subtotal by quantity … »
    async b_m4_colonne() {
      const page = P();
      // 294,1 → 294,8 : défilement jusqu'à l'étape « Colonne personnalisée » (≈ 150 px, comme l'original)
      await molette(294.1, 150, 0.7);
      await shot('defile');
      const plus = etapeCC().getByRole('img', { name: 'add icon' });
      await arriverCliquer(296.0, 296.9, plus, { dur: 0.9 });
      await editeur().waitFor({ timeout: 10000 });
      await sleep(150); anchor(297.0);
      await shot('editeur_cc');
      // 298,2 → 298,4 : formule collée d'un coup
      await at(298.2); anchor(298.2);
      // espace final : sans lui, la liste d'autocomplétion « Quantity » s'ouvre (prise fenêtrée) et reste 3 s dans le zoom
      await page.keyboard.insertText('[Subtotal] / [Quantity] ');
      await page.waitForFunction(() => /\[Subtotal\] \/ \[Quantity\]/.test(document.querySelector('.cm-content')?.innerText || ''), null, { timeout: 5000 });
      await sansAutocompletion();
      anchor(298.4);
      await shot('formule_cc');
      const nom = page.getByPlaceholder(/Donnez un nom/).filter({ visible: true }).last();
      await arriverCliquer(301.0, 301.15, nom, { dur: 0.8, ox: 0.15 });
      await taper(301.3, 301.95, NOM_CC);
      await shot('nom_cc');
      await arriverCliquer(302.4, 302.55, termine(), { dur: 0.4 });
      await etapeCC().getByText(NOM_CC).waitFor({ timeout: 10000 });
      await sleep(150); anchor(302.75);
      await shot('pastille_cc');
      // aperçu de l'étape (0.65 : bouton ▶ de l'étape ; dans l'original l'aperçu s'affiche à 303,3)
      const play = page.getByRole('button', { name: 'play icon' }).filter({ visible: true }).last();
      await arriverCliquer(303.05, 303.2, play, { dur: 0.45 });
      await page.getByRole('columnheader', { name: NOM_CC }).or(page.getByTestId('header-cell').filter({ hasText: NOM_CC })).first()
        .waitFor({ timeout: 20000 }).catch(() => log('colonne Prix unitaire non vue'));
      await sleep(150); anchor(303.4);
      // 303,3 → 304,0 : défilement vers l'aperçu de l'étape (haut du tableau ≈ y 150)
      const hautApercu = await page.evaluate((n) => {
        const h = [...document.querySelectorAll('[data-testid="header-cell"], [role="columnheader"]')].filter((e) => e.innerText.trim() === n);
        return h.length ? h[h.length - 1].getBoundingClientRect().y : null;
      }, NOM_CC);
      log('haut aperçu CC', hautApercu);
      await moveTo(1150, 520, M.DEBUG ? 0.05 : 0.3);
      if (hautApercu != null) await molette(303.5, Math.max(0, hautApercu - 150), 0.5);
      await shot('apercu_cc');
      // 304,6 → 306,8 : main posée sur la colonne « Prix unitaire » (zoom de l'original)
      const cellules = await page.evaluate((n) => {
        const h = [...document.querySelectorAll('[data-testid="header-cell"], [role="columnheader"]')].filter((e) => e.innerText.trim() === n).pop();
        if (!h) return null; const r = h.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      }, NOM_CC);
      if (cellules) await hoverAt(304.6, null, { xy: { x: cellules.x + 10, y: cellules.y + 190 }, dur: 0.6 });
      await shot('colonne_prix');
    },

    // 306,8 → 330,2 — « … custom expressions in the summaries … Summarize … Custom Expression … press on the F … share … »
    async b_m4_resume() {
      const page = P();
      // 306,9 → 307,3 : défilement jusqu'à l'étape Résumer (bas de page)
      await molette(306.9, 900, 0.4);
      const choisir = page.getByText('Choisissez une fonction ou une métrique').filter({ visible: true }).first();
      await arriverCliquer(308.3, 308.55, choisir, { dur: 0.9, ox: 0.35 });
      const perso = page.getByText('Expression personnalisée', { exact: true }).filter({ visible: true }).first();
      await perso.waitFor({ timeout: 10000 });
      await sleep(100); anchor(309.0);
      await shot('fonctions');
      await arriverCliquer(309.1, 309.5, perso, { dur: 0.4, ox: 0.3 });
      await editeur().waitFor({ timeout: 10000 });
      await sleep(150); anchor(309.9);
      await shot('editeur_resume');
      const f = page.getByLabel('Navigateur de fonctions').filter({ visible: true }).first();
      await arriverCliquer(312.1, 312.25, f, { dur: 1.2 });
      await page.getByText('Agrégations', { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 10000 });
      await sleep(150); anchor(312.5);
      await shot('navigateur');
      // 312,6 → 316,2 : on parcourt la liste (molette), puis on remonte
      const liste = page.getByText('Agrégations', { exact: true }).filter({ visible: true }).first();
      const bL = await box(liste);
      await hoverAt(312.9, null, { xy: { x: bL.x + 150, y: bL.y + 160 }, dur: 0.35 });
      await molette(313.0, 360, 1.4, 10);
      await shot('liste_defilee');
      await molette(314.8, -360, 1.0, 8);
      // 316,4 → 323,5 : curseur (I) dans la zone d'expression
      const bE = await box(editeur(), 0.45, 0.5);
      await hoverAt(316.4, null, { xy: { x: bE.x, y: bE.y + 40 }, dur: 0.8 });
      // 324,2 → 324,3 : expression collée
      await at(324.2); anchor(324.2);
      await editeur().focus().catch(() => {});
      await page.keyboard.insertText('Share([Total] > 50)');
      await page.waitForFunction(() => /Share\(\[Total\] > 50\)/.test(document.querySelector('.cm-content')?.innerText || ''), null, { timeout: 5000 })
        .catch(() => log('expression non vue'));
      await sansAutocompletion();
      anchor(324.3);
      await shot('expression');
      const nom = page.getByPlaceholder(/Donnez un nom/).filter({ visible: true }).last();
      await arriverCliquer(326.2, 326.35, nom, { dur: 0.8, ox: 0.15 });
      await taper(326.5, 327.1, NOM_AGG);
      await shot('nom_agg');
      await arriverCliquer(327.8, 327.95, termine(), { dur: 0.5 });
      await page.getByText(NOM_AGG, { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 10000 });
      await sleep(150); anchor(328.65);
      await shot('pastille_agg');
      const visualiser = page.getByRole('button', { name: 'Visualiser' });
      await arriverCliquer(329.35, 329.6, visualiser, { dur: 0.7, ox: 0.45 });
      await page.getByText(/76[.,]54/).first().waitFor({ timeout: 30000 });
      await sleep(150); anchor(330.15);
      await shot('resultat');
    },

    // 330,2 → 344,1 — « … group our results into any dimensional column … Summarize … group by … product category. »
    async b_m4_regrouper() {
      const page = P();
      await hoverAt(330.9, null, { xy: { x: 300, y: 800 }, dur: 0.6 });   // main en bas à gauche (330,9 → 333,0)
      const resumer = page.getByRole('button', { name: 'sum icon Résumer', exact: true }).filter({ visible: true }).first();
      await arriverCliquer(333.6, 333.75, resumer, { dur: 0.6 });
      await page.getByRole('heading', { name: 'Regrouper par' }).waitFor({ timeout: 10000 });
      await sleep(100); anchor(333.9);
      await shot('barre_resumer');
      // 334,0 → 338,8 : la main descend dans la liste « Regrouper par », qui défile jusqu'à la section Product
      const item = (n) => page.getByRole('listitem', { name: n, exact: true }).filter({ visible: true }).first();
      await hoverAt(334.4, item('User ID'), { dur: 0.5, ox: 0.25 });
      await hoverAt(335.2, item('Tax'), { dur: 0.7, ox: 0.3 });
      const cat = item('Category');
      const yCat = async () => (await cat.boundingBox())?.y ?? 9999;
      const yVoulu = 560;   // Category à mi-hauteur du panneau (zoom de l'original 338,5 → 340,6)
      let reste = (await yCat()) - yVoulu;
      log('défilement liste', Math.round(reste));
      await molette(335.6, Math.max(0, reste * 0.55), 1.2, 10);
      await hoverAt(337.2, null, { xy: { x: 1340, y: 650 }, dur: 0.4 });
      reste = (await yCat()) - yVoulu;
      if (reste > 5) await molette(337.4, reste, 0.9, 8);
      await shot('liste_product');
      await arriverCliquer(338.95, 339.0, cat, { dur: 0.6, ox: 0.2 });
      await page.getByText(/par Product → Category/).first().waitFor({ timeout: 30000 }).catch(() => log('titre regroupé non vu'));
      await page.getByText('Widget', { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 30000 });
      await sleep(150); anchor(339.25);
      await shot('regroupe');
      await arriverCliquer(340.4, 340.55, termine(), { dur: 0.6 });
      await page.getByRole('heading', { name: 'Regrouper par' }).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => log('barre latérale toujours ouverte'));
      await sleep(400); anchor(340.8);
      // 341,0 → 341,5 : la main remonte en traversant les barres (infobulles), vers le haut de la fenêtre
      const barre = async (n, dy) => { const b = await box(page.getByText(n, { exact: true }).filter({ visible: true }).first()); return { x: b.x, y: b.y - dy }; };
      await hoverAt(341.0, null, { xy: await barre('Widget', 60), dur: 0.4 });
      await hoverAt(341.3, null, { xy: await barre('Gizmo', 260), dur: 0.3 });
      await shot('infobulle');
      await hoverAt(341.6, null, { xy: { x: 900, y: 100 }, dur: 0.3 });
      await at(344.1); anchor(344.1);
      await shot('fin_partie_b');
    },
  };
};
