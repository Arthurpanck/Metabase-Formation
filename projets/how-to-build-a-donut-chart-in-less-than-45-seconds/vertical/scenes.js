/**
 * « How to build a donut chart in less than 45 seconds » (010, short vertical) rejoué dans Metabase 0.65.6.1 en français.
 * Fenêtre PORTRAIT (viewport 1000×1658 CSS = rapport 0,60 de l'original) ; zooms et carte titre au montage (config.json).
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s) : hoverAt(arrivée) puis clickAt(clic, …, { dur: 0.1 }).
 * Données : modèle SQL « Commandes » (preparer_donnees.py), totaux par région identiques à l'original.
 * Écarts 0.65 : sélecteur de données en mini-menu (« Nos analyses » → « Commandes », étape en plus, faite vite) ;
 * devise passée en euro (étape « Unité de devise » en plus, entre « Devise » et le nombre de décimales).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, vis, sleep } = M;
  const P = () => M.page;
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  const reglages = () => P().getByRole('complementary').filter({ has: P().getByRole('tablist') });
  /** arrivée du curseur à ta, clic à tc */
  async function clic(ta, tc, loc, o = {}) {
    await hoverAt(ta, loc, { ...o, dur: o.dur ?? 0.5 });
    await clickAt(tc, loc, { ...o, dur: 0.05 });   // déjà sur la cible : le clic tombe à tc
  }

  return {
    // 0 → 9,2 s : « Let's start by going to New, Question, we are going to click the orders model. » (0-4,1 : carte titre)
    async debut() {
      const page = P();
      const nouveau = page.getByRole('button', { name: 'Nouveau' }).first();
      await nouveau.waitFor({ timeout: 30000 });
      await page.getByText(/Salut|Content de te voir|Bonjour/).first().waitFor({ timeout: 20000 }).catch(() => {});
      // l'original n'a pas de barre latérale sur l'accueil
      if (await vis(page.getByRole('heading', { name: 'Bien démarrer' }))) {
        await page.getByRole('button', { name: 'Afficher/masquer la barre latérale' }).click();
        await page.getByRole('heading', { name: 'Bien démarrer' }).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      }
      await M.moveTo(760, 330, 0.05);
      await sleep(500);
      M.recaler(0);   // la mise en place ne doit pas consommer l'horloge du tempo (PIEGES v4)
      anchor(0);
      await shot('accueil');
      await hoverAt(4.4, null, { xy: { x: 800, y: 300 }, dur: 0.3 });
      await clic(4.8, 5.15, nouveau);
      await shot('menu_nouveau');
      await clic(6.3, 6.45, page.getByRole('menuitem', { name: /Question/ }).first(), { dur: 0.6 });
      // 0.65 : mini-menu de données au lieu de la fenêtre « Pick your starting data » → « Nos analyses » puis « Commandes »
      const nos = page.getByRole('menuitem', { name: /Nos analyses/ });
      await nos.waitFor({ timeout: 15000 });
      await clic(7.1, 7.25, nos, { dur: 0.5 });
      const cmd = page.getByRole('menuitem', { name: /Commandes/ }).first();
      await cmd.waitFor({ timeout: 15000 });
      await clic(7.75, 8.05, cmd, { dur: 0.35 });
      await page.getByTestId('aggregate-step').waitFor({ timeout: 15000 });
      anchor(8.3);
      await shot('editeur');
    },

    // 9,58 → 16,1 : « For summarize, let's do a sum of Sales, pick a column to group by, we'll say region, and we'll click visualize. »
    async resumer() {
      const page = P();
      await clic(9.0, 9.35, page.getByTestId('aggregate-step').getByText(/Choisissez une fonction/).first(), { dur: 0.7 });
      const somme = dlg().getByText('Somme de ...', { exact: true }).first();
      await somme.waitFor({ timeout: 15000 });
      await clic(10.25, 10.45, somme, { dur: 0.5 });
      const ventes = dlg().getByText('Ventes', { exact: true }).first();
      await ventes.waitFor({ timeout: 15000 });
      await clic(11.25, 11.65, ventes, { dur: 0.5 });
      await shot('somme');
      await clic(12.25, 12.65, page.getByTestId('breakout-step').getByText(/Choisissez une colonne/).first(), { dur: 0.6 });
      const region = dlg().getByText('Région', { exact: true }).first();
      await region.waitFor({ timeout: 15000 });
      await shot('colonnes');
      await clic(14.25, 14.35, region, { dur: 0.8 });
      await clic(15.1, 15.3, page.getByRole('button', { name: 'Visualiser' }).first(), { dur: 0.6 });
      await page.getByTestId('cell-data').getByText('Ouest', { exact: true }).first().waitFor({ timeout: 20000 });
      anchor(15.9);
      await shot('tableau');
    },

    // 16,8 → 20,5 : « Next, let's come down here to visualization, and we're going to change this to a pie. »
    async camembert() {
      const page = P();
      await hoverAt(16.9, null, { xy: { x: 300, y: 1100 }, dur: 0.8 });
      await clic(17.5, 18.1, page.getByText('Visualisation', { exact: true }).last(), { dur: 0.6 });
      const pie = page.getByRole('option', { name: /Camembert/ });
      await pie.waitFor({ timeout: 15000 });
      await clic(19.2, 19.6, pie, { dur: 0.7, dy: -10 });
      await page.getByText('Total', { exact: true }).first().waitFor({ timeout: 15000 });
      anchor(19.9);
      await shot('anneau');
    },

    // 21,0 → 29,3 : « We'll come in here to the settings, under sum of Sales, let's change this to a currency, and decimal places we'll put zero. »
    async format() {
      const page = P();
      await clic(21.25, 21.65, page.getByRole('button', { name: 'gear icon' }).first(), { dur: 0.5 });
      await reglages().waitFor({ timeout: 15000 });
      anchor(21.8);
      await shot('options');
      await clic(23.4, 23.6, reglages().getByRole('button', { name: 'ellipsis icon' }).first(), { dur: 0.8 });
      const style = dlg().getByRole('textbox', { name: 'Style', exact: true });
      await style.waitFor({ timeout: 15000 });
      await clic(24.55, 24.65, style, { dur: 0.5 });
      const devise = page.getByRole('option', { name: 'Devise' });
      await devise.waitFor({ timeout: 15000 });
      await clic(25.45, 25.95, devise, { dur: 0.5 });
      // 0.65 / FR : passer l'unité en euro (étape en plus, faite vite)
      const unite = dlg().getByRole('textbox', { name: 'Unité de devise' });
      await unite.waitFor({ timeout: 15000 });
      await clic(26.3, 26.4, unite, { dur: 0.3 });
      await at(26.5); anchor(26.5);
      for (const ch of 'Euro') { await page.keyboard.insertText(ch); if (!M.DEBUG) await sleep(40); }
      const euro = page.getByRole('option', { name: /^Euro/ }).first();
      await euro.waitFor({ timeout: 15000 });
      await shot('euro');
      await clic(26.85, 26.95, euro, { dur: 0.25 });
      const dec = dlg().getByRole('textbox', { name: 'Nombre de décimales' });
      await clic(27.4, 27.6, dec, { dur: 0.35 });
      await at(27.9); anchor(27.9);
      await page.keyboard.type('0', { delay: 60 });
      await shot('decimales');
    },

    // 29,3 → 37,5 : « Next, let's go to the display, we'll show labels, and now we have a beautiful donut chart. Cheers! »
    async affichage() {
      const page = P();
      await clic(30.0, 30.65, reglages().getByRole('tab', { name: 'Affichage', exact: true }), { dur: 0.9 });
      await sleep(300);
      await shot('onglet_affichage');
      // interrupteur Mantine : l'input est masqué, on vise la piste visible
      const piste = reglages().getByRole('switch', { name: 'Afficher les libellés', exact: true }).locator('xpath=following-sibling::span[1]');
      await clic(31.75, 32.15, piste, { dur: 0.8 });
      await sleep(400);
      await shot('libelles');
      // anneau : centre = libellé « Total », rayon d'après le plus grand svg du graphique ; parts dans le sens horaire depuis midi
      const tot = await box(page.getByText('Total', { exact: true }).first());
      const R = await page.getByTestId('query-visualization-root').first().evaluate(root => {
        let best = null;
        for (const s of root.querySelectorAll('svg')) { const b = s.getBoundingClientRect(); if (!best || b.width * b.height > best.width * best.height) best = b; }
        return Math.min(best.width, best.height) / 2;
      });
      const c = { x: tot.x, y: tot.y - 12 };
      const sur = (frac) => { const a = 2 * Math.PI * frac; return { x: c.x + 0.75 * R * Math.sin(a), y: c.y - 0.75 * R * Math.cos(a) }; };
      M.log('anneau centre', Math.round(c.x), Math.round(c.y), 'rayon', Math.round(R));
      // 33,0 : passage sur Sud (dernière part, en haut à gauche), 33,25 : arrivée sur Ouest (première part, en haut à droite)
      await hoverAt(33.0, null, { xy: sur(0.95), dur: 0.8 });
      await hoverAt(33.25, null, { xy: sur(0.06), dur: 0.25 });
      const t1 = Date.now();
      await shot('infobulle');
      // survol tenu jusqu'au fondu de fin : au moins 4,25 s RÉELLES (sinon, après un retard, le montage fige l'arrivée)
      await at(37.5);
      if (!M.DEBUG) { const reste = 4250 - (Date.now() - t1); if (reste > 0) await sleep(reste); }
      anchor(37.5);
      await at(38.6); if (!M.DEBUG) await sleep(1100); anchor(38.6);
    },
  };
};
