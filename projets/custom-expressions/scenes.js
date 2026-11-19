/**
 * « Custom expressions | Metabase tutorial » (016) — Metabase 0.65 en français, plein cadre 1920×954 (comme l'original).
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s). clickAt(t, …) : le curseur ARRIVE sur la cible à t.
 * Écarts de version : sélecteur de données en mini-menu (Sample Database → table) au lieu de « Raw Data » ;
 * réglage de colonne sans bouton « Done » (clic hors du panneau) ; noms des colonnes calculées traduits.
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, vis } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;
  const NOM_COLONNE = 'Pourcentage de remise';
  const NOM_METRIQUE = 'Part des notes élevées';

  // ---- aides ----
  const pop = () => P().locator('[data-element-id="mantine-popover"], [role="dialog"]').filter({ visible: true }).last();
  const nouveau = () => P().getByRole('button', { name: 'Nouveau' }).first();
  const visualiser = () => P().getByRole('button', { name: 'Visualiser' });
  const termine = () => P().getByRole('button', { name: 'Terminé' }).filter({ visible: true }).last();
  /** arrivée du curseur à ta, clic à tc */
  async function clic(ta, tc, loc, o = {}) {
    if (tc - ta > 0.12) {
      await hoverAt(ta, loc, { ...o, dur: o.dur ?? 0.5 });
      await clickAt(tc, loc, { ...o, dur: 0.05 });
    } else await clickAt(tc, loc, { ...o, dur: o.dur ?? 0.5 });
  }
  /** frappe à intervalles réguliers de t0 à t1 (une lettre à la fois, comme l'original) */
  async function taper(t0, t1, texte) {
    await at(t0); anchor(t0);
    const n = texte.length, st = Date.now(), d = Math.max(0, (t1 - t0) * 1000);
    for (let i = 0; i < n; i++) {
      await P().keyboard.insertText(texte[i]);
      if (!M.DEBUG) { const w = st + ((i + 1) / n) * d - Date.now(); if (w > 0) await sleep(w); }
    }
    if (t1 > t0 + 0.06) anchor(t1);
  }
  /** valide la suggestion d'autocomplétion surlignée (Tab) à l'instant t */
  async function valider(t, attendu) {
    await at(t);
    const liste = P().getByRole('listbox').filter({ visible: true }).getByRole('option', { selected: true }).filter({ hasText: attendu });
    await liste.first().waitFor({ timeout: 8000 }).catch(() => M.log('pas de suggestion « ' + attendu + ' » à ' + t));
    await sleep(120);
    await P().keyboard.press('Tab'); anchor(t);
  }
  /** Nouveau → Question → Sample Database → table */
  async function nouvelleQuestion(tNouv, tQ, tBase, tTable, table, o = {}) {
    const page = P();
    await clic(tNouv[0], tNouv[1], nouveau(), { dur: o.dur ?? 0.8 });
    const q = page.getByRole('menuitem', { name: 'Question' });
    await q.waitFor({ timeout: 10000 });
    // href très long (…/notebook#eyJ…) : bulle d'état de Chrome au survol -> href court
    await q.evaluate(e => { const a = e.closest('a') || e.querySelector('a') || e; if (a.getAttribute('href')) a.setAttribute('href', '/question/notebook'); }).catch(() => {});
    await clic(tQ[0], tQ[1], q, { dur: 0.4 });
    const base = page.getByText('Sample Database', { exact: true }).first();
    await base.waitFor({ timeout: 20000 }); anchor(tQ[1] + 0.25); await shot('donnees_depart');
    if (o.repos) await hoverAt(o.repos[0], null, { xy: o.repos[1], dur: 0.8 });
    await clic(tBase[0], tBase[1], base, { dur: 0.6 });
    const tab = page.getByText(table, { exact: true }).first();
    await tab.waitFor({ timeout: 10000 }); await shot('tables');
    await clic(tTable[0], tTable[1], tab, { dur: 0.4 });
    await page.getByTestId('step-preview-button').first().waitFor({ timeout: 20000 });
    anchor(tTable[1] + 0.25); await shot('editeur_' + table);
  }
  /** point d'une cellule de la table de résultats : n-ième ligne visible, colonne repérée par son en-tête (texte exact) */
  async function cellule(entete, ligne) {
    const page = P();
    const h = await page.getByTestId('header-cell').filter({ hasText: new RegExp('^' + entete + '$') }).first().boundingBox();
    const id = await page.getByTestId('header-cell').first().boundingBox();
    const cells = page.locator('[data-testid="cell-data"]');
    const ys = [];
    for (let i = 0, n = Math.min(await cells.count(), 300); i < n; i++) {
      const b = await cells.nth(i).boundingBox();
      if (b && b.x < id.x + id.width + 10 && b.y > h.y + 10 && b.y + b.height < 890) ys.push(b.y + b.height / 2);
    }
    ys.sort((a, b) => a - b);
    return { x: h.x + h.width - 14, y: ys[Math.min(ligne, ys.length - 1)] };
  }
  async function attendreTable() {
    await P().locator('[data-testid="cell-data"]').first().waitFor({ timeout: 30000 });
    await sleep(300);
  }

  return {
    // 0 → 80 s — phrases 0 à 13 : colonne personnalisée « Pourcentage de remise »
    async colonne() {
      const page = P();
      await page.goto(BASE + '/');
      await nouveau().waitFor({ timeout: 30000 });
      await page.getByText(/Essayez ces radiographies/).first().waitFor({ timeout: 20000 }).catch(() => {});
      // l'original n'a pas de barre latérale sur l'accueil
      if (await vis(page.getByRole('heading', { name: 'Bien démarrer' }))) {
        await page.getByRole('button', { name: 'Afficher/masquer la barre latérale' }).click();
        await page.getByRole('heading', { name: 'Bien démarrer' }).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      }
      await M.moveTo(1420, 240, 0.05);
      await sleep(600);
      M.recaler(0); anchor(0); await shot('accueil');

      await nouvelleQuestion([4.75, 5.9], [6.75, 7.0], [13.9, 14.25], [14.75, 15.3], 'Orders');

      // aperçu, puis fermeture
      const apercu = page.getByTestId('step-preview-button').first();
      await clic(21.5, 22.5, apercu, { dur: 1.0 });
      const fermer = page.getByRole('img', { name: 'close icon' }).first();
      await fermer.waitFor({ timeout: 20000 }); await page.locator('[data-testid="cell-data"], td').first().waitFor({ timeout: 20000 }).catch(() => {});
      anchor(22.75); await shot('apercu');
      await hoverAt(26.0, null, { xy: { x: 690, y: 345 }, dur: 1.2 });        // vers les colonnes Discount / Subtotal (1re ligne, pas l'en-tête : carte de description en anglais)
      await hoverAt(29.0, null, { xy: { x: 450, y: 345 }, dur: 1.2 });
      await clic(32.25, 32.7, fermer, { dur: 1.0 });
      await apercu.waitFor({ timeout: 10000 }); anchor(33.0);

      // colonne personnalisée : [Discount] / [Subtotal]
      const perso = page.getByLabel('Colonne personnalisée').first();
      await clic(34.5, 35.25, perso, { dur: 0.8 });
      const editeur = page.locator('.cm-content').filter({ visible: true }).last();
      await editeur.waitFor({ timeout: 10000 }); anchor(35.5); await shot('editeur_formule');
      await editeur.click(); // le focus est déjà dans l'éditeur ; clic de sécurité sans mouvement visible du curseur
      await hoverAt(36.8, null, { xy: { x: 1000, y: 620 }, dur: 0.8 });       // curseur écarté du champ (absent dans l'original)
      await taper(37.25, 37.5, '[Dis');
      await valider(38.5, 'Discount');
      await taper(38.75, 39.25, ' / ');
      await taper(40.25, 41.0, '[Subt');
      await valider(41.75, 'Subtotal'); await shot('formule');
      const nom = page.getByPlaceholder(/Donnez un nom/).filter({ visible: true }).last();
      await clic(46.5, 47.5, nom, { dur: 1.0 });
      await taper(52.75, 55.75, NOM_COLONNE); await shot('nom_colonne');
      await clic(56.75, 57.25, termine(), { dur: 0.6 });
      await clic(58.75, 59.1, visualiser(), { dur: 0.6 });
      await attendreTable(); anchor(59.75); await shot('table');

      // glisser la colonne près de Subtotal
      const entete = () => page.getByTestId('header-cell').filter({ hasText: NOM_COLONNE }).first();
      const tax = page.getByTestId('header-cell').filter({ hasText: /^Tax$/ }).first();
      await hoverAt(61.5, entete(), { dur: 1.2 });
      const a = await M.box(entete()), b = await M.box(tax);
      await at(62.1); anchor(62.1);
      await page.mouse.down(); await sleep(150);
      await M.moveTo(b.x - 4, a.y + 2, M.DEBUG ? 0.4 : 1.6);
      await sleep(120); await page.mouse.up(); anchor(63.9);
      // l'original redescend dans le tableau : sinon l'infobulle et la carte « Aucune description » restent sur l'en-tête
      await hoverAt(64.5, null, { xy: await cellule(NOM_COLONNE, 3), dur: 0.5 });
      await sleep(300); await shot('colonne_deplacee');

      // engrenage → Style : Pourcentage
      await clic(68.0, 68.5, entete().getByText(NOM_COLONNE), { dur: 0.6 });
      const engrenage = pop().getByRole('img', { name: 'gear icon' });
      await engrenage.waitFor({ timeout: 10000 }); await shot('menu_entete');
      await clic(69.25, 69.5, engrenage, { dur: 0.4 });
      const style = page.getByText('Style', { exact: true }).locator('xpath=following::input[1]');
      await style.waitFor({ timeout: 10000 }); await shot('reglages');
      await clic(70.75, 71.5, style, { dur: 0.7 });
      const pct = page.getByRole('option', { name: 'Pourcentage' });
      await pct.waitFor({ timeout: 10000 }); await shot('styles');
      await clic(72.25, 73.0, pct, { dur: 0.5 });
      await page.getByText(/^\d+(\.\d+)?%$/).first().waitFor({ timeout: 10000 }).catch(() => {});
      // pas de bouton « Done » en 0.65 : clic hors du panneau (zone vide à droite de la table)
      await clickAt(73.75, null, { xy: { x: 1600, y: 800 }, dur: 0.5 });
      await sleep(300); anchor(74.0); await shot('pourcentages');
      await hoverAt(75.5, null, { xy: await cellule(NOM_COLONNE, 2), dur: 1.0 });
      await hoverAt(77.0, null, { xy: await cellule(NOM_COLONNE, 7), dur: 1.0 });
      await hoverAt(78.5, null, { xy: await cellule(NOM_COLONNE, 12), dur: 1.0 });
    },

    // 80 → 182 s — phrases 14 à 26 : deux filtres (ET), puis une expression de filtre (OU)
    async filtres() {
      const page = P();
      await nouvelleQuestion([80.5, 80.9], [81.75, 81.9], [82.75, 83.9], [84.5, 85.25], 'Orders', { dur: 1.0 });
      const ajout = page.getByText('Ajoutez des filtres pour affiner votre réponse');
      await clic(86.25, 89.6, ajout, { dur: 0.8 });
      const total = pop().getByText('Total', { exact: true });
      await total.waitFor({ timeout: 10000 }); anchor(89.75); await shot('colonnes');
      await hoverAt(91.5, pop().getByText('Product ID', { exact: true }), { dur: 0.8 });
      await hoverAt(93.5, pop().getByText('Subtotal', { exact: true }), { dur: 0.8 });
      await clic(96.0, 96.75, total, { dur: 0.8 });
      const op = page.getByRole('button', { name: 'Opérateur de filtre' });
      await op.waitFor({ timeout: 10000 }); await shot('total');
      await clic(98.0, 98.6, op, { dur: 0.6 });
      await clic(99.25, 99.75, page.getByRole('menuitem', { name: 'Supérieur à' }), { dur: 0.4 });
      const champ = () => pop().getByRole('textbox').first();
      await clic(101.0, 101.5, champ(), { dur: 0.6 });
      await taper(102.25, 102.75, '100');
      await clic(104.0, 104.5, pop().getByRole('button', { name: 'Ajouter un filtre' }), { dur: 0.5 });
      const etape = page.getByTestId('step-filter-0-0');
      await etape.getByText(/Total est supérieur à 100/).waitFor({ timeout: 10000 }).catch(() => {});
      anchor(104.75); await shot('filtre_1');
      await clic(106.0, 106.4, etape.getByLabel('add icon').first(), { dur: 0.6 });
      await clic(107.5, 107.75, pop().getByText('Quantity', { exact: true }), { dur: 0.3 });
      await clic(108.5, 108.6, page.getByRole('button', { name: 'Opérateur de filtre' }), { dur: 0.3 });
      await clic(109.25, 109.6, page.getByRole('menuitem', { name: 'Supérieur à' }), { dur: 0.3 });
      await clic(110.25, 110.5, champ(), { dur: 0.3 });
      await taper(110.7, 110.75, '4');
      await clic(111.0, 112.0, pop().getByRole('button', { name: 'Ajouter un filtre' }), { dur: 0.4 });
      await etape.getByText(/Quantity est supérieur à 4/).waitFor({ timeout: 10000 }).catch(() => {});
      anchor(112.25); await shot('filtre_2');
      await clic(113.0, 113.5, visualiser(), { dur: 0.6 });
      await attendreTable(); anchor(114.0); await shot('table_et');
      await hoverAt(116.0, null, { xy: await cellule('Total', 11), dur: 1.5 });
      await hoverAt(126.5, null, { xy: await cellule('Total', 4), dur: 1.5 });
      await hoverAt(129.5, null, { xy: await cellule('Quantity', 4), dur: 1.5 });
      await hoverAt(132.5, null, { xy: await cellule('Quantity', 12), dur: 2.0 });

      // retour à l'éditeur, suppression des deux filtres
      const editeurBtn = page.getByRole('button', { name: /Éditeur/ }).first();
      await clic(139.0, 139.85, editeurBtn, { dur: 1.0 });
      await etape.waitFor({ timeout: 15000 }); anchor(140.0); await shot('notebook_filtres');
      const croix = () => etape.getByLabel('close icon').first();
      await clic(140.75, 141.1, croix(), { dur: 0.5 });
      await sleep(200);
      await clic(142.0, 142.25, croix(), { dur: 0.4 });
      await sleep(300); await shot('filtres_retires');
      // sans filtre ni résumé, 0.65 affiche la barre d'étapes « Filtre / Résumer / … » comme l'original
      const etapeFiltre = page.getByRole('button', { name: 'Filtre', exact: true }).filter({ visible: true }).first();
      await clic(142.9, 143.4, etapeFiltre, { dur: 0.5 });
      const expr = pop().getByText('Expression personnalisée', { exact: true });
      await expr.waitFor({ timeout: 10000 }); anchor(143.5); await shot('colonnes_2');
      // l'original fait défiler la liste jusqu'à « Custom Expression »
      await hoverAt(144.4, pop().getByText('Created At', { exact: true }).first(), { dur: 0.6 });
      await at(144.5); anchor(144.5);
      await page.mouse.wheel(0, 400); await sleep(250); anchor(144.75);
      await clic(145.5, 146.5, expr, { dur: 0.6 });
      const editeur = page.locator('.cm-content').filter({ visible: true }).last();
      await editeur.waitFor({ timeout: 10000 }); anchor(146.75); await shot('editeur_filtre');
      await hoverAt(148.5, null, { xy: { x: 1000, y: 640 }, dur: 1.0 });
      await taper(150.75, 151.25, '([Tot');
      await valider(151.75, 'Total');
      await taper(152.0, 153.5, ' > 100)');
      await taper(153.75, 155.25, ' OR (');
      await taper(155.5, 155.75, '[Qua');
      await valider(156.25, 'Quantity');
      await taper(156.75, 158.0, ' > 4)'); await shot('expression_filtre');
      await clic(161.5, 163.4, termine(), { dur: 1.2 });
      await clic(163.75, 164.9, visualiser(), { dur: 0.5 });
      await attendreTable(); anchor(165.4); await shot('table_ou');
      await hoverAt(167.5, null, { xy: await cellule('Total', 1), dur: 1.5 });
      await hoverAt(171.0, null, { xy: await cellule('Quantity', 1), dur: 1.5 });
      await hoverAt(174.5, null, { xy: await cellule('Quantity', 6), dur: 1.5 });
      await hoverAt(178.0, null, { xy: await cellule('Total', 6), dur: 1.5 });
    },

    // 182 → 258,1 s — phrases 27 à 37 : métrique Share([Rating] > 4), regroupement par Category, barres
    async resume() {
      const page = P();
      await nouvelleQuestion([182.75, 183.15], [183.75, 184.0], [187.75, 188.75], [189.0, 191.1], 'Products',
        { dur: 1.0, repos: [185.5, { x: 900, y: 520 }] });
      const metrique = page.getByText('Choisissez une fonction ou une métrique');
      await clic(192.25, 195.15, metrique, { dur: 0.8 });
      const expr = pop().getByText('Expression personnalisée', { exact: true });
      await expr.waitFor({ timeout: 10000 }); anchor(195.4); await shot('metriques');
      await clic(196.0, 197.6, expr, { dur: 0.5 });
      const editeur = page.locator('.cm-content').filter({ visible: true }).last();
      await editeur.waitFor({ timeout: 10000 }); anchor(197.75); await shot('editeur_metrique');
      await hoverAt(199.5, null, { xy: { x: 1000, y: 760 }, dur: 1.0 });
      await taper(200.75, 200.75, 'S'); await shot('fonctions');
      await valider(205.5, 'Share'); await shot('aide_share');
      await taper(213.5, 214.0, '[Rati');
      await valider(214.5, 'Rating');
      await taper(214.75, 216.0, ' > 4');
      // la parenthèse fermante vient déjà de l'autocomplétion de Share( ) : on passe derrière au lieu de la taper
      await at(216.25); await P().keyboard.press('End'); anchor(216.25); await shot('share');
      const nom = page.getByPlaceholder(/Donnez un nom/).filter({ visible: true }).last();
      await clic(217.2, 217.75, nom, { dur: 0.5 });
      await taper(218.9, 221.0, NOM_METRIQUE);
      await clic(223.0, 223.25, termine(), { dur: 0.5 });
      await clic(224.0, 224.5, visualiser(), { dur: 0.5 });
      await page.getByText(/^(0\.38|38\s?%)$/).first().waitFor({ timeout: 30000 });   // 0.65 : « 38% » (original : 0.38)
      anchor(224.75); await shot('resultat_038');
      await hoverAt(228.0, null, { xy: { x: 1300, y: 300 }, dur: 1.5 });

      // barre latérale Résumer → Category
      const resumer = page.getByRole('button', { name: /Résumer/ }).first();
      await clic(232.0, 232.35, resumer, { dur: 1.2 });
      const cat = page.getByRole('complementary').getByText('Category', { exact: true }).first();
      await cat.waitFor({ timeout: 10000 }); anchor(232.9); await shot('barre_resumer');
      await hoverAt(233.75, page.getByRole('complementary').getByText('Title', { exact: true }).first(), { dur: 0.5 });
      await clic(234.25, 234.5, cat, { dur: 0.3 });
      await page.getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 20000 });
      anchor(234.75); await shot('par_categorie');

      // Visualisation → Barres
      const visu = page.getByRole('button', { name: 'Visualisation', exact: true });
      await clic(236.0, 236.4, visu, { dur: 0.8 });
      const barres = page.getByText('Barres', { exact: true });
      await barres.waitFor({ timeout: 10000 }); anchor(236.5); await shot('types');
      await clic(237.25, 237.75, barres, { dy: -36, dur: 0.4 });
      await page.locator('main svg').first().waitFor({ timeout: 20000 }); await sleep(700);
      anchor(238.0); await shot('barres');
      // barres (ECharts) triées par x : Doohickey, Gadget, Gizmo, Widget
      const loc = page.locator('main svg path[fill], main svg rect[fill]'), bs = [];
      for (let i = 0, n = await loc.count(); i < n; i++) { const b = await loc.nth(i).boundingBox(); if (b && b.width > 30 && b.height > 30 && b.width < 600) bs.push(b); }
      bs.sort((a, b) => a.x - b.x);
      if (bs.length < 4) throw new Error('barres introuvables : ' + bs.length);
      const centre = (b) => ({ x: b.x + b.width / 2, y: b.y + b.height * 0.55 });
      // arrivée par le bas (sous l'axe x) pour ne pas traverser les autres barres ; petit mouvement final pour garder l'infobulle
      const g = centre(bs[2]), bas = bs[2].y + bs[2].height + 40;
      await hoverAt(239.6, null, { xy: { x: g.x, y: bas }, dur: 1.0 });
      await hoverAt(240.5, null, { xy: g, dur: 0.6 });
      await hoverAt(240.9, null, { xy: { x: g.x + 3, y: g.y + 2 }, dur: 0.2 }); await shot('gizmo');
      await hoverAt(242.25, null, { xy: centre(bs[1]), dur: 0.8 });
      await hoverAt(242.5, null, { xy: centre(bs[0]), dur: 0.3 });
      await hoverAt(243.75, null, { xy: centre(bs[1]), dur: 0.6 });
      await hoverAt(245.0, null, { xy: centre(bs[3]), dur: 0.8 }); await shot('widget');
      await hoverAt(256.6, null, { xy: { x: centre(bs[3]).x + 60, y: 160 }, dur: 0.5 });
      await at(258.1); anchor(258.1);
    },
  };
};
