/**
 * Scénario de « Pivot tables | Metabase tutorial » (024), rejoué dans Metabase 0.65 en français.
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4 i/s).
 * L'original filme la page entière (1280×720, pas de fenêtre ni de zoom) : CSS = px × 1,25 (viewport 1600×900).
 * Écarts de version (0.38 → 0.65) :
 *  - « Ask a question » → « Custom question » devient « Nouveau » → « Question » ;
 *  - après le choix « Tableau croisé dynamique », la 0.65 reste sur la liste des graphiques : clic sur la roue
 *    de l'icône pour ouvrir les options (l'original les affiche tout seul) ;
 *  - le champ de ligne s'ouvre par « … » (fenêtre « Ordre de tri / Afficher les totaux / Titre de colonne »)
 *    au lieu d'un chevron qui déplie le champ.
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, moveTo, sleep, log } = M;
  const P = () => M.page;
  const css = (px, py) => ({ x: Math.round(px * 1.25), y: Math.round(py * 1.25) });
  const pop = () => P().locator('[data-element-id="mantine-popover"], [role="dialog"]').filter({ visible: true }).last();
  const champ = (n) => P().getByRole('button', { name: new RegExp('^grabber icon ' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) });
  const pivot = () => P().getByTestId('pivot-table');
  /** survol d'un point de l'original (px du cadre 1280×720) à l'instant t */
  const vers = (t, px, py, dur = 0.5) => hoverAt(t, null, { xy: css(px, py), dur });

  /** glisser-déposer minuté : saisie à t1, dépôt à t2 (dnd-kit : mouvement en plusieurs pas) */
  async function glisser(t1, t2, from, to) {
    await hoverAt(t1, null, { xy: from, dur: 0.1 });
    await P().mouse.down(); await sleep(120);
    const n = 40, st = Date.now(), d = (t2 - t1 - 0.25) * 1000;
    for (let i = 1; i <= n; i++) {
      const p = i / n, e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      await P().mouse.move(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
      const w = st + p * d - Date.now(); if (w > 0) await sleep(w);
    }
    M.moveTo && await moveTo(to.x, to.y, 0.05);   // garde la position du curseur dessiné
    await at(t2); anchor(t2); await P().mouse.up();
  }

  /** un pas de molette à l'instant t ; la grille virtualisée laisse des cellules vides le temps du rendu (QA) :
   *  ancre avant le pas, attente du rendu, ancre 0,02 s plus loin -> le rendu tient dans une image */
  async function pas(t, dy, g) {
    await at(t); anchor(t);
    await P().mouse.wheel(0, dy);
    await P().waitForFunction(({ x, y }) => {
      const pts = [[x, y], [x - 300, y + 120], [x - 500, y - 80]];
      // une vraie cellule (texte court) sous chaque point, pas le conteneur de la grille
      return pts.every(([a, b]) => { const e = document.elementFromPoint(a, b); const n = e ? (e.textContent || '').trim().length : 0; return n > 0 && n < 30; });
    }, { x: g.x, y: g.y }, { timeout: 3000 }).catch(() => log('rendu de la grille non confirmé à', t));
    await sleep(30); anchor(t + 0.02);
  }

  return {
    // 0 → 16,25 s : accueil, Nouveau → Question, Sample Database → Orders
    async accueil() {
      const page = P();
      const nouveau = page.getByRole('button', { name: 'Nouveau' }).first();
      await nouveau.waitFor({ timeout: 30000 });
      await page.getByText(/radiographies|Essayez/).first().waitFor({ timeout: 30000 }).catch(() => {});
      // la 0.65 ouvre la barre de navigation sur l'accueil (absente de l'original) : raccourci « [ »
      if (await page.getByRole('link', { name: /Accueil$/ }).first().isVisible().catch(() => false)) { await page.mouse.click(1200, 600); await page.keyboard.press('['); }
      await moveTo(css(607, 500).x, css(607, 500).y, 0.05);
      await sleep(800);
      M.recaler(0); anchor(0); await shot('accueil');

      await hoverAt(8.7, nouveau, { dur: 0.6 });
      await clickAt(9.4, nouveau, { dur: 0.1 });
      const q = page.getByRole('menuitem', { name: 'Question' });
      await q.waitFor();
      // lien à URL très longue : bulle d'état de Chrome au survol -> href court (la navigation passe par le routeur)
      await q.evaluate(e => { const a = e.closest('a') || e.querySelector('a') || e; if (a.getAttribute('href')) a.setAttribute('href', '/question/notebook'); }).catch(() => {});
      await hoverAt(9.75, q, { dur: 0.3 });
      await clickAt(10.4, q, { dur: 0.1 });
      const sd = page.getByText('Sample Database', { exact: true }).first();
      await sd.waitFor({ timeout: 20000 }); anchor(10.5); await shot('donnees');
      await hoverAt(11.2, null, { xy: { x: 560, y: 470 }, dur: 0.5 });   // l'original laisse le curseur sous la carte choisie
      await hoverAt(13.5, sd, { dur: 0.5 });
      await clickAt(13.85, sd, { dur: 0.1 });
      const orders = page.getByText('Orders', { exact: true }).first();
      await orders.waitFor({ timeout: 15000 }); await shot('tables');
      await hoverAt(14.15, orders, { dur: 0.3 });
      await clickAt(16.1, orders, { dur: 0.1 });
      await page.getByText('Choisissez une fonction ou une métrique').waitFor({ timeout: 20000 });
      anchor(16.25); await shot('editeur');
      await vers(16.45, 190, 330, 0.2);   // l'original laisse le curseur où était « Orders », hors du champ de métrique (QA)
    },

    // 16,25 → 37,4 s : Somme de Subtotal par Created At: Année, Product → Category, User → State ; Visualiser
    async resumer() {
      const page = P();
      const fonction = page.getByText('Choisissez une fonction ou une métrique');
      await hoverAt(19.5, fonction, { dur: 0.6 });
      await clickAt(19.6, fonction, { dur: 0.1 });
      // COUPE de l'original (19,6 → 19,75) : le choix de la métrique n'est pas filmé ; ici il se fait sans tempo,
      // compressé au montage entre deux ancres rapprochées (montage.ecart_ancres_min = 0,02)
      await pop().getByRole('option', { name: /^Somme de/ }).first().click();
      await pop().getByText('Subtotal', { exact: true }).first().click();
      await page.getByTestId('aggregate-step').getByText('Somme de Subtotal', { exact: true }).first().waitFor().catch(() =>
        page.getByText('Somme de Subtotal', { exact: true }).first().waitFor());
      // 0.65 : le sélecteur de colonne peut rester ouvert après le choix (PIÈGES v7) -> Échap, puis attendre sa fermeture
      if (await page.getByPlaceholder('Rechercher…').or(page.getByPlaceholder('Rechercher...')).first().isVisible().catch(() => false)) await page.keyboard.press('Escape');
      await page.locator('[data-element-id="mantine-popover"]').filter({ visible: true }).first().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('popover métrique encore ouvert'));
      await moveTo(css(187, 272).x, css(187, 272).y, 0.02);
      await sleep(400); anchor(19.64); await shot('somme_subtotal');

      const regrouper = page.getByText('Choisissez une colonne pour regrouper par');
      await vers(21.0, 315, 307, 1.0);
      await hoverAt(21.3, regrouper, { dur: 0.3 });
      await clickAt(22.15, regrouper, { dur: 0.1 });
      await hoverAt(22.75, pop().getByText('Quantity', { exact: true }).first(), { dur: 0.35 });
      const ca = pop().getByRole('option', { name: 'Created At' }).first();
      await hoverAt(23.0, ca, { ox: 0.3, dur: 0.25 }); await shot('created_at');
      const bucket = pop().getByRole('button', { name: 'Compartiment temporel' }).first();
      await hoverAt(23.6, bucket, { dur: 0.5 });
      await clickAt(23.8, bucket, { dur: 0.1 });
      await hoverAt(24.0, page.getByRole('menuitem', { name: 'Mois', exact: true }), { dur: 0.2 });
      await hoverAt(24.25, page.getByRole('menuitem', { name: 'Trimestre', exact: true }), { dur: 0.2 });
      const annee = page.getByRole('menuitem', { name: 'Année', exact: true });
      await hoverAt(24.4, annee, { dur: 0.15 });
      await clickAt(24.6, annee, { dur: 0.1 });
      await page.getByText('Created At: Année', { exact: true }).first().waitFor(); await shot('annee');

      const plus = () => page.getByTestId('breakout-step').getByLabel('add icon');
      await hoverAt(25.45, plus(), { dur: 0.65 });
      await clickAt(25.6, plus(), { dur: 0.1 });
      const prod = pop().getByRole('heading', { name: 'Product', exact: true });
      await hoverAt(26.4, prod, { dur: 0.6 });
      await clickAt(26.85, prod, { dur: 0.1 });
      const cat = pop().getByText('Category', { exact: true }).first();
      await cat.waitFor(); await shot('product');
      await hoverAt(27.75, pop().getByRole('option', { name: 'Created At' }).last(), { ox: 0.3, dur: 0.7 });
      await hoverAt(28.2, cat, { dur: 0.4 });
      await clickAt(28.6, cat, { dur: 0.1 });
      await page.getByText('Product → Category', { exact: true }).first().waitFor();
      await hoverAt(29.5, plus(), { dur: 0.5 });
      await clickAt(29.9, plus(), { dur: 0.1 });
      const user = pop().getByRole('heading', { name: 'User', exact: true });
      await hoverAt(30.7, user, { dur: 0.6 });
      await clickAt(30.9, user, { dur: 0.1 });
      const state = pop().getByText('State', { exact: true }).first();
      await state.waitFor(); await shot('user');
      await hoverAt(31.1, state, { dur: 0.2 });
      await clickAt(33.0, state, { dur: 0.1 });
      const chipState = page.getByText('User → State', { exact: true }).first();
      await chipState.waitFor(); await shot('trois');
      await vers(34.2, 420, 470, 1.0);
      await hoverAt(35.25, chipState, { dur: 0.8 });
      const visualiser = page.getByRole('button', { name: 'Visualiser' });
      await hoverAt(36.25, visualiser, { dur: 0.8 });
      await clickAt(37.05, visualiser, { dur: 0.1 });
      await page.locator('[data-testid="cell-data"]').first().waitFor({ timeout: 30000 });
      await sleep(200); anchor(37.35); await shot('table');
    },

    // 37,4 → 48,8 s : table brute, Visualisation → Tableau croisé dynamique (+ roue des options en 0.65)
    async visualisation() {
      const page = P();
      await vers(38.6, 300, 520, 1.0);
      await vers(40.5, 168, 629, 0.8);
      await vers(41.25, 296, 587, 0.4);
      await vers(41.5, 573, 445, 0.25);
      await vers(41.75, 347, 373, 0.25);
      await vers(42.0, 296, 560, 0.25);
      await vers(42.25, 502, 656, 0.25);
      await vers(42.6, 493, 640, 0.3);
      const visu = page.getByText('Visualisation', { exact: true }).last();
      await vers(43.0, 261, 690, 0.4);
      await hoverAt(43.3, visu, { dur: 0.3 });
      await clickAt(44.35, visu, { dur: 0.1 });
      const ico = page.getByRole('button', { name: 'pivot_table icon' });
      await ico.waitFor(); anchor(44.6); await shot('graphiques');
      await hoverAt(45.3, page.getByRole('button', { name: 'Terminé' }), { dx: -40, dur: 0.6 });
      await vers(46.0, 173, 600, 0.5);
      await hoverAt(46.3, ico, { dur: 0.3 });
      await clickAt(46.95, ico, { dur: 0.1 });
      await pivot().getByText('AK', { exact: true }).first().waitFor({ timeout: 30000 });
      await shot('pivot');
      // 0.65 : options du tableau croisé derrière la petite roue de l'icône sélectionnée (étape en plus, rapide)
      const roue = page.getByRole('option', { name: /Tableau croisé dynamique/ }).getByRole('button', { name: 'gear icon' });
      await hoverAt(47.15, roue, { dur: 0.2 });   // options visibles à ≈ 47,55 s comme l'original (QA)
      await clickAt(47.4, roue, { dur: 0.1 });
      await page.getByText('Afficher les totaux des lignes').waitFor({ timeout: 15000 });
      await sleep(200); anchor(47.6); await shot('options');
    },

    // 48,8 → 95,5 s : lecture de la table, défilements, replis, « Afficher les totaux »
    async tableau() {
      const page = P();
      await vers(52.0, 400, 232, 1.2);
      await hoverAt(54.0, pivot().getByText('2025', { exact: true }).first(), { dx: 160, dur: 1.2 });
      await hoverAt(56.0, pivot().getByText('2025', { exact: true }).first(), { dur: 1.0 });   // année d'AK (QA)
      await hoverAt(58.0, page.getByRole('grid', { name: 'pivot-table-top-header' }).getByText('Doohickey', { exact: true }), { dur: 1.2 }); await shot('doohickey');
      await hoverAt(60.0, page.getByRole('grid', { name: 'pivot-table-top-header' }).getByText('Widget', { exact: true }), { dur: 1.2 });
      await vers(62.0, 480, 204, 1.2);
      const tot = pivot().getByText(/^1.093,71$/).first();
      await hoverAt(64.0, tot, { dur: 1.2 }); await shot('totaux_lignes');
      await hoverAt(65.5, pivot().getByText(/^4.893,08$/).first(), { dur: 0.8 });
      const grille = page.getByRole('grid', { name: 'pivot-table-body-grid' });
      const tl = await box(page.getByRole('grid', { name: 'pivot-table-top-header' }).getByText(/^Totaux des lig/), 0.5, 0.5);
      const g0 = await box(grille, 0.5, 0.35); const g = { x: tl.x, y: g0.y };
      await hoverAt(67.0, null, { xy: g, dur: 0.8 });
      // 68,4 → 69,3 : défilement jusqu'en bas (totaux généraux)
      for (let i = 0; i < 15; i++) await pas(68.4 + i * 0.06, 1000, g);
      await sleep(300); anchor(69.3); await shot('bas');
      const gt = page.getByText(/^Totaux généraux$|^Total général$/).first();
      const b = await box(gt).catch(() => null);
      await vers(70.0, 840, 560, 0.5);
      await vers(70.5, 640, 645, 0.5);
      if (b) await hoverAt(71.6, null, { xy: { x: b.x + 260, y: b.y }, dur: 0.9 });
      await vers(73.3, 885, 445, 0.7);
      // 73,55 → 74,8 : retour en haut
      for (let i = 0; i < 15; i++) await pas(73.55 + i * 0.08, -1000, g);
      await sleep(300); anchor(74.8); await shot('haut');

      // replis / déplis : « − » de AK puis AL, « + » de AL puis AK
      const moins = async (etat) => { const e = await box(pivot().getByText(etat, { exact: true }).first(), 1, 0.5); return { x: e.x + 15, y: e.y }; };
      const plusTot = async (etat) => { const e = await box(pivot().getByText('Totaux pour ' + etat, { exact: true }).first(), 1, 0.5); return { x: e.x + 15, y: e.y }; };
      await vers(76.0, 512, 261, 0.75);
      await hoverAt(76.25, null, { xy: await moins('AK'), dur: 0.25 });
      await clickAt(77.9, null, { xy: await moins('AK'), dur: 0.05 });
      await pivot().getByText('Totaux pour AK', { exact: true }).first().waitFor(); await shot('repli_ak');
      await vers(78.5, 440, 213, 0.4);   // quitte la ligne repliée : pas d'infobulle « Totaux pour AK » sur l'en-tête (QA)
      await hoverAt(79.0, null, { xy: await moins('AL'), dur: 0.45 });
      await clickAt(79.95, null, { xy: await moins('AL'), dur: 0.05 }); await sleep(300); await shot('repli_al');
      await hoverAt(80.75, null, { xy: await plusTot('AL'), dur: 0.5 });
      await clickAt(81.1, null, { xy: await plusTot('AL'), dur: 0.05 }); await sleep(300);
      await hoverAt(81.5, null, { xy: await plusTot('AK'), dur: 0.3 });
      await clickAt(81.9, null, { xy: await plusTot('AK'), dur: 0.05 });
      await pivot().getByText('2025', { exact: true }).first().waitFor(); await sleep(200); await shot('depli');

      // 82,3 → 95,1 : champ « User → State » des lignes : « … » → « Afficher les totaux » off puis on
      const fs = champ('User → State');
      await vers(82.75, 400, 219, 0.45);
      await vers(83.0, 288, 267, 0.25);
      await hoverAt(83.25, fs, { ox: 0.55, dur: 0.25 });
      await hoverAt(84.8, fs, { ox: 0.3, dur: 1.0 });
      await hoverAt(86.5, fs, { ox: 0.7, dur: 1.2 });
      const ell = fs.getByRole('button', { name: 'ellipsis icon' });
      await hoverAt(87.6, ell, { dur: 0.8 });
      await clickAt(87.85, ell, { dur: 0.1 });
      const bascule = pop().getByText('Afficher les totaux', { exact: true });
      await bascule.waitFor(); await shot('options_champ');
      const piste = async () => { const r = await box(bascule.locator('xpath=ancestor::*[.//input][1]').locator('input').first().locator('xpath=..'), 0.5, 0.5).catch(() => null); return r; };
      let pt = await piste();
      if (!pt) { const e = await box(bascule, 1, 0.5); pt = { x: e.x + 290, y: e.y }; }
      await vers(88.5, 152, 320, 0.4);
      await hoverAt(89.25, null, { xy: pt, dur: 0.6 });
      await clickAt(90.6, null, { xy: pt, dur: 0.05 });
      await pivot().getByText('Totaux pour AK', { exact: true }).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => log('totaux AK encore visibles ?'));
      await sleep(200); anchor(90.75); await shot('sans_totaux');
      await clickAt(92.85, null, { xy: pt, dur: 0.05 });
      await pivot().getByText('Totaux pour AK', { exact: true }).first().waitFor({ timeout: 10000 }).catch(() => log('totaux AK absents ?'));
      await sleep(200); anchor(93.0); await shot('avec_totaux');
      await vers(93.75, 355, 485, 0.6);
      // l'original replie le champ par son chevron ; ici la fenêtre se ferme par un clic dans le panneau, à côté du champ
      const lignes = page.getByText('Lignes', { exact: true }).first();
      await hoverAt(94.0, lignes, { dx: 120, dur: 0.25 });
      await clickAt(95.1, lignes, { dx: 120, dur: 0.1 });
      await bascule.waitFor({ state: 'hidden', timeout: 3000 }).catch(async () => { log('fenêtre du champ encore ouverte : Échap'); await page.keyboard.press('Escape'); });
      await sleep(150); anchor(95.25); await shot('ferme');
    },

    // 95,5 → 130,3 s : échanges lignes / colonnes par glisser-déposer, puis repos
    async glisser() {
      const page = P();
      await vers(95.75, 312, 259, 0.4);
      await vers(97.0, 285, 416, 1.0);
      const caf = await box(champ('Created At: Année'), 0.5, 0.5);
      await hoverAt(103.25, null, { xy: { x: caf.x + 60, y: caf.y + 45 }, dur: 0.6 });
      await hoverAt(105.2, null, { xy: { x: caf.x + 70, y: caf.y + 35 }, dur: 1.5 });
      const us = await box(champ('User → State'), 0.5, 0.5);
      await hoverAt(105.5, null, { xy: { x: us.x + 30, y: caf.y }, dur: 0.3 });
      // 1) User → State : Lignes → Colonnes, après Product → Category
      const pc = await box(champ('Product → Category'), 0.5, 1.0);
      await glisser(106.1, 107.65, { x: us.x + 30, y: us.y }, { x: us.x + 30, y: pc.y + 20 });
      await page.waitForFunction(() => true); await sleep(400);
      await shot('state_colonnes');
      // 2) Product → Category : Colonnes → Lignes, avant Created At: Année
      const pc2 = await box(champ('Product → Category'), 0.5, 0.5);
      await hoverAt(108.05, null, { xy: { x: pc2.x + 20, y: pc2.y + 40 }, dur: 0.3 });
      const ca2 = await box(champ('Created At: Année'), 0.5, 0.0);
      await glisser(108.65, 109.7, { x: pc2.x - 5, y: pc2.y }, { x: pc2.x - 10, y: ca2.y - 15 });
      await sleep(400); await shot('category_lignes');
      await pivot().getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(300); anchor(110.3);
      await hoverAt(110.55, champ('Created At: Année'), { ox: 0.35, dur: 0.25 });
      await shot('final');
      await at(130.3); anchor(130.3);
    },
  };
};
