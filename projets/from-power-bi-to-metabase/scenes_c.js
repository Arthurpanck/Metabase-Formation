// EXPLORATION (provisoire)
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  const cartes = () => P().getByTestId('dashcard');
  const disposition = () => P().evaluate(() => {
    const g = document.querySelector('[data-testid=dashboard-grid]')?.getBoundingClientRect();
    return [...document.querySelectorAll('[data-testid=dashcard-container]')].map(e => { const b = e.getBoundingClientRect();
      return [e.innerText.split('\n')[0].slice(0, 30), Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; })
      .concat([['grille', g && Math.round(g.x), g && Math.round(g.y), g && Math.round(g.width), g && Math.round(g.height)]]);
  });
  return {
    async c_amorce() {
      const page = P();
      await page.goto(M.cfg.base + '/');
      await sleep(3000);
      await shot('accueil');
      M.recaler(343); anchor(343);
    },
    async c_explore() {
      const page = P();
      const nouveau = page.getByRole('button', { name: 'Nouveau' }).first();
      await clickAt(361, nouveau, { dur: 0.5 });
      const tdb = page.getByRole('menuitem', { name: /Tableau de bord/ }).first();
      await tdb.waitFor({ timeout: 10000 });
      await shot('menu');
      await clickAt(362, tdb, { dur: 0.3 });
      const fen = page.getByRole('dialog').filter({ hasText: 'Nouveau tableau de bord' }).filter({ visible: true }).last();
      const nom = fen.getByLabel('Nom', { exact: true });
      await nom.waitFor({ timeout: 10000 });
      await shot('fenetre');
      await nom.focus();
      await page.keyboard.type('Exemple de tableau de bord');
      const champColl = fen.getByTestId('collection-picker-button');
      log('collection par défaut', await champColl.innerText());
      await clickAt(364, champColl, { dur: 0.3 });
      const choix = page.getByRole('dialog').filter({ hasText: 'Sélectionner une collection' }).filter({ visible: true }).last();
      await sleep(1000);
      await shot('choix_coll');
      const ligne = choix.getByText("Collection de l'entreprise", { exact: true }).first();
      await clickAt(365, ligne, { dur: 0.3 });
      await shot('coll_choisie');
      await clickAt(366, choix.getByRole('button', { name: 'Sélectionner', exact: true }), { dur: 0.3 });
      await shot('fenetre_remplie');
      await clickAt(367, fen.getByRole('button', { name: 'Créer', exact: true }), { dur: 0.3 });
      await page.getByRole('button', { name: 'Ajouter un graphique' }).waitFor({ timeout: 20000 });
      await shot('vide');
      await clickAt(368, page.getByRole('button', { name: 'Ajouter un graphique' }), { dur: 0.3 });
      await sleep(1500);
      await shot('lateral');
      await M.dump();
      const lat = page.getByTestId('add-card-sidebar');
      for (const q of ['Sièges actifs', 'Abonnements actifs', 'Sièges inactifs', 'Abonnements inactifs', "Nombre d'événements", 'Abonnements actifs par mois', 'Somme des paiements par pays']) {
        const n = await cartes().count();
        await clickAt(369, lat.getByRole('menuitem', { name: q, exact: true }), { dur: 0.2 });
        await page.waitForFunction((n) => document.querySelectorAll('[data-testid=dashcard]').length > n, n, { timeout: 15000 });
        await sleep(500);
      }
      await sleep(2000);
      await shot('sept_cartes');
      log('disposition', JSON.stringify(await disposition()));
      await M.dump();
    },
  };
};
