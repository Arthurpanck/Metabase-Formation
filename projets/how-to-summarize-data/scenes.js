/**
 * « How to summarize data | Getting started with Metabase » (005, 4 min 28) — Metabase 0.65 en français.
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s). clickAt(t, …) : le curseur ARRIVE sur la cible à t.
 * 0 → 37,6 s : carte de titre puis face cam dans l'original ; ici la carte de titre (montage) puis la table Orders immobile.
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, moveTo } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;

  const resumer = () => P().getByRole('button', { name: /Résumer/ }).first();
  const pastille = () => P().getByTestId('aggregation-item').first();
  const pop = () => P().getByRole('dialog').filter({ visible: true }).last();
  const barre = () => P().getByTestId('sidebar-content');
  const ligne = (nom) => barre().getByRole('listitem', { name: nom, exact: true }).first();
  const dim = (nom) => ligne(nom).getByText(nom, { exact: true });
  /** ouvre le menu de la pastille d'agrégation (la pastille reste parfois « expanded » après un choix : 2ᵉ clic) */
  async function ouvrirPastille(t, o = {}) {
    // après un choix dans le menu, la pastille reste « aria-expanded=true » : un 1er clic ne ferait que la refermer
    if ((await pastille().getAttribute('aria-expanded')) === 'true' && !(await pop().isVisible().catch(() => false))) {
      await pastille().dispatchEvent('click'); await sleep(200);
    }
    await clickAt(t, pastille(), o);
    try { await pop().waitFor({ timeout: 1500 }); }
    catch (e) { M.log('pastille : 2e clic'); await pastille().click(); await pop().waitFor({ timeout: 5000 }); }
  }
  /** après un choix, le menu de la pastille reste parfois ouvert en 0.65 : Échap (invisible à l'image) */
  async function fermerPop() {
    await sleep(500);
    if (await pop().isVisible().catch(() => false)) { M.log('menu resté ouvert : Échap'); await P().keyboard.press('Escape'); await sleep(250); }
  }
  /** points (marqueurs) de la courbe ECharts, triés de gauche à droite : centres en px CSS */
  async function points() {
    const page = P();
    await page.locator('main svg path').first().waitFor({ timeout: 20000 });
    await sleep(600);
    return page.evaluate(() => {
      const out = [];
      for (const svg of document.querySelectorAll('main svg')) {
        const r = svg.getBoundingClientRect(); if (r.width < 400) continue;
        for (const p of svg.querySelectorAll('path')) {
          const b = p.getBoundingClientRect();
          if (b.width >= 4 && b.width <= 16 && Math.abs(b.width - b.height) < 2) out.push({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
        }
      }
      out.sort((a, b) => a.x - b.x);
      return out.filter((p, i) => i === 0 || Math.abs(p.x - out[i - 1].x) > 2);
    });
  }
  /** survol d'un point de graphique : petits mouvements réels pour qu'ECharts affiche l'infobulle */
  async function survolPoint(t, p, dur) {
    await hoverAt(t, null, { xy: p, dur });
    for (const d of [1.5, -1, 0, 1, 0]) { await P().mouse.move(p.x + d, p.y + d); await sleep(60); }
  }
  /** arriver sur la cible à tArr, y rester, cliquer à tClic (l'original marque un temps avant de cliquer) */
  async function pointerCliquer(tArr, tClic, loc, dur = 0.6) {
    await hoverAt(tArr, loc, { dur });
    await clickAt(tClic, loc, { dur: 0.1 });
  }
  async function cacherCurseur() { await P().evaluate(() => window.__fcSet && window.__fcSet(-80, -80)); }

  return {
    // Mise en place sans tempo : table Orders ouverte depuis Parcourir > Bases de données > Sample Database.
    async mise_en_place() {
      const page = P();
      await page.goto(BASE + '/browse/databases/1');
      await page.getByText('Orders', { exact: true }).first().click();
      await page.getByText('Affichage des 2,000 lignes premiers').waitFor({ timeout: 30000 });
      // barre de navigation de gauche ouverte par la page « Bases de données » : absente de l'original
      if (await page.getByTestId('main-navbar-root').isVisible().catch(() => false)) await page.keyboard.press('[');
      await sleep(1500);
      await moveTo(1180, 880, 0.05);
      await cacherCurseur();
      anchor(0);
      await shot('orders');
    },

    // 38 → 75 s : phrases « Here we have the orders table… » → « … more than 18,000 orders ».
    async compter() {
      const page = P();
      await clickAt(52.9, resumer(), { dur: 0.6 });
      await barre().getByText('Résumer par').waitFor();
      await shot('panneau');
      await hoverAt(59.3, pastille(), { dur: 0.6 });
      await ouvrirPastille(60.4, { dur: 0.3 });
      await pointerCliquer(63.0, 63.7, pop().getByText('Nombre de lignes', { exact: true }), 0.5);
      await page.getByText('18,760').first().waitFor({ timeout: 20000 });
      await fermerPop();
      anchor(64.0);
      await shot('18760');
    },

    // 75 → 95 s : « Change the count of rows to sum of… total » → 1,510,621.68.
    async somme() {
      const page = P();
      await hoverAt(79.5, pastille(), { dur: 0.7 });
      await ouvrirPastille(79.9, { dur: 0.2 });
      await pointerCliquer(82.0, 82.75, pop().getByText('Somme de ...', { exact: true }), 0.6);
      await hoverAt(83.25, pop().getByPlaceholder(/Rechercher/), { dur: 0.5 });
      await pointerCliquer(88.25, 88.9, pop().getByText('Total', { exact: true }), 0.6);
      await page.getByText('1,510,621.68').first().waitFor({ timeout: 20000 });
      await fermerPop();
      anchor(89.3);
      await shot('somme');
    },

    // 95 → 152 s : regroupement par Created At (mois), glissé Dec 2026 → Dec 2027, survol des points.
    async par_mois() {
      const page = P();
      await hoverAt(105.5, dim('Created At'), { dur: 0.8 });
      await clickAt(105.9, dim('Created At'), { dur: 0.2 });
      await page.getByText('Somme de Total par Created At : Mois').or(page.getByText(/Created At.*Mois/)).first().waitFor({ timeout: 20000 });
      await sleep(800);
      anchor(106.8);
      await shot('courbe_mois');
      // 49 mois (avril 2025 → avril 2029) ; décembre 2026 = indice 20, décembre 2027 = indice 32
      const pts = await points();
      M.log('points', pts.length);
      const pas = (pts[pts.length - 1].x - pts[0].x) / (pts.length - 1);
      const yd = pts[0].y - 330;
      await M.dragAt(123.5, { x: pts[20].x - pas * 0.4, y: yd }, { x: pts[32].x + pas * 0.2, y: yd }, 1.85);
      await page.getByText(/Created At.* est /).first().waitFor({ timeout: 20000 }).catch(() => {});
      await sleep(800);
      anchor(125.8);
      await shot('filtre');
      const p2 = await points();
      M.log('points filtrés', p2.length);
      await survolPoint(131.25, p2[0], 1.0);
      await shot('point_dec');
      await survolPoint(138.25, p2[1], 0.8);
      await shot('point_jan');
      await hoverAt(147.2, null, { xy: { x: p2[1].x + 140, y: p2[0].y + 150 }, dur: 0.8 });
    },

    // 152 → 172 s : retirer le filtre, Résumer, « par mois » → Plus… → Année.
    async par_annee() {
      const page = P();
      const croix = page.getByTestId('filter-pill').getByLabel(/close|Supprimer|Retirer/).first();
      await clickAt(153.7, croix, { dur: 0.7 });
      await sleep(500);
      anchor(154.5);
      if (!(await barre().isVisible().catch(() => false))) await clickAt(155.75, resumer(), { dur: 0.7 });
      else await hoverAt(155.75, resumer(), { dur: 0.7 });
      await barre().getByText('Regrouper par').waitFor();
      const bucket = ligne('Created At').getByLabel('Compartiment temporel');
      await hoverAt(158.0, bucket, { dur: 0.8 });
      await clickAt(159.5, bucket, { dur: 0.2 });
      await shot('periodes');
      await hoverAt(161.5, pop().getByText('Année', { exact: true }), { dur: 0.5 });
      const plus = pop().getByText(/^Plus/).first();
      if (await plus.isVisible().catch(() => false)) { await clickAt(161.9, plus, { dur: 0.3 }); await shot('periodes_plus'); }
      await hoverAt(163.4, pop().getByText(/Jour de l.année/).first(), { dur: 0.6 }).catch(() => {});
      await hoverAt(164.6, pop().getByText(/Jour de la semaine/).first(), { dur: 0.6 }).catch(() => {});
      await clickAt(165.5, pop().getByText('Année', { exact: true }), { dur: 0.6 });
      await page.getByText(/Created At ?: Année/).first().waitFor({ timeout: 20000 }).catch(() => {});
      await sleep(600);
      anchor(166.2);
      await shot('courbe_annee');
    },

    // 172 → 195 s : Somme cumulée de Total.
    async cumul() {
      const page = P();
      await hoverAt(177.0, pastille(), { dur: 0.8 });
      await ouvrirPastille(177.5, { dur: 0.1 });
      await shot('pastille_somme');
      const retour = pop().getByText('Somme de ...', { exact: true });
      if (await retour.isVisible().catch(() => false)) await clickAt(178.25, retour, { dur: 0.5 });
      await pointerCliquer(180.25, 180.55, pop().getByText('Somme cumulée de ...', { exact: true }), 0.6);
      await pointerCliquer(181.75, 182.6, pop().getByText('Total', { exact: true }), 0.5);
      await page.getByText(/Somme cumulée de Total/).first().waitFor({ timeout: 20000 });
      await fermerPop();
      await sleep(800);
      anchor(182.9);
      await shot('cumul');
      const p3 = await points();
      M.log('points cumul', p3.length);
      await hoverAt(188.0, null, { xy: { x: (p3[1].x + p3[2].x) / 2, y: (p3[1].y + p3[2].y) / 2 + 6 }, dur: 1.2 });
      await survolPoint(190.0, p3[3], 1.6);
      await shot('cumul_survol');
    },

    // 195 → 211 s : vue tableau, puis panneau Visualisation.
    async tableau() {
      const page = P();
      const basc = page.getByRole('img', { name: 'Basculer vers les données' }).first();
      await clickAt(197.25, basc, { dur: 0.8 });
      await sleep(400); anchor(198.3);
      await shot('vue_tableau');
      await pointerCliquer(200.0, 201.4, page.getByText('Visualisation', { exact: true }).last(), 0.9);
      await sleep(500); anchor(201.7);
      await shot('visualisation');
      await hoverAt(205.0, null, { xy: { x: 120, y: 330 }, dur: 1.2 });
      await hoverAt(208.0, null, { xy: { x: 200, y: 420 }, dur: 1.6 });
      await hoverAt(210.4, null, { xy: { x: 140, y: 250 }, dur: 1.0 });
    },

    // 211 → 252 s : Accounts, compter par Active Subscription puis par Country.
    async accounts() {
      const page = P();
      await clickAt(211.4, page.getByTestId('head-crumbs-container').getByText('Sample Database', { exact: true }).first(), { dur: 0.6 });
      const tuile = page.getByText('Accounts', { exact: true }).first();
      await tuile.waitFor({ timeout: 20000 });
      // la page « Bases de données » ouvre la barre de navigation de gauche (absente de l'original) : raccourci « [ »
      const nav = page.getByTestId('main-navbar-root');
      if (await nav.isVisible().catch(() => false)) {
        await page.keyboard.press('[');
        await sleep(400);
        if (await nav.isVisible().catch(() => false)) M.log('barre de navigation toujours visible');
      }
      anchor(211.9);
      await shot('bases');
      await pointerCliquer(212.75, 213.9, tuile, 0.6);
      await page.getByText('Affichage des 2,000 lignes premiers').waitFor({ timeout: 30000 });
      await sleep(600);
      anchor(214.4);
      await shot('accounts');
      const entete = (n) => page.getByTestId('header-cell').getByText(n, { exact: true }).first();
      // en 0.65 la colonne Country est hors champ à droite : défilement horizontal de la table pendant « Here is the data… »
      await hoverAt(219.0, null, { xy: { x: 900, y: 500 }, dur: 0.9 });
      for (let i = 0; i < 12; i++) { await page.mouse.wheel(80, 0); await sleep(M.DEBUG ? 20 : 70); }
      anchor(220.2);
      await hoverAt(223.0, entete('Active Subscription'), { dur: 0.8 });
      await hoverAt(224.0, entete('Country'), { dur: 0.6 });
      await shot('info_country');
      await pointerCliquer(231.75, 232.2, resumer(), 0.9);
      await barre().getByText('Regrouper par').waitFor();
      await shot('panneau_accounts');
      await pointerCliquer(236.9, 238.1, dim('Active Subscription'), 1.0);
      await page.getByText(/Nombre par Active Subscription/).first().waitFor({ timeout: 20000 }).catch(() => {});
      await sleep(600);
      anchor(238.7);
      await shot('barres');
      await hoverAt(243.4, dim('Legacy Plan'), { dur: 0.6 });
      await at(243.5);
      for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 60); await sleep(M.DEBUG ? 20 : 180); }
      anchor(244.8);
      await pointerCliquer(245.0, 245.45, dim('Country'), 0.3);
      await page.getByText(/Nombre par Country/).first().waitFor({ timeout: 20000 }).catch(() => {});
      await sleep(1000);
      anchor(245.9);
      await shot('carte');
      await survolPoint(250.0, { x: 375, y: 440 }, 1.0);
      await shot('carte_usa');
      await survolPoint(251.0, { x: 450, y: 320 }, 0.6);
      await survolPoint(252.25, { x: 613, y: 416 }, 0.9);
      await shot('carte_fin');
      await at(262.0); anchor(262.0);
    },
  };
};
