// brouillon d'exploration
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  return {
    async a_explore() {
      const page = P();
      await page.goto(M.cfg.base + '/collection/5');
      await page.getByText('Nombre de comptes', { exact: true }).first().waitFor({ timeout: 30000 });
      await sleep(1500);
      await page.keyboard.press('[');
      await sleep(800);
      await clickAt(1, page.getByRole('button', { name: 'Nouveau' }).first(), { dur: 0.3 });
      await clickAt(2, page.getByRole('menuitem', { name: /Tableau de bord/ }).first(), { dur: 0.3 });
      await sleep(1000);
      const dlg = page.getByRole('dialog').filter({ visible: true }).last();
      await page.keyboard.type('Tableau de bord d\'exemple', { delay: 30 });
      await clickAt(3, dlg.getByTestId('collection-picker-button'), { dur: 0.3 });
      await sleep(1500);
      await shot('picker');
      const d2 = page.getByRole('dialog').filter({ visible: true }).last();
      log('picker', (await d2.innerText()).replace(/\n/g, ' | '));
      log('tabs', JSON.stringify(await d2.getByRole('tab').allInnerTexts()));
      log('btns', JSON.stringify(await d2.getByRole('button').allInnerTexts()));
      const row = d2.getByRole('link', { name: /Collection de tableaux de bord/ });
      log('row link', await row.count());
      const row2 = d2.getByText('Collection de tableaux de bord', { exact: true });
      log('row txt', await row2.count());
      await hoverAt(4, row2.first(), { dur: 0.3 });
      await clickAt(5, row2.first(), { dur: 0.3 });
      await sleep(500);
      await shot('picker_sel');
      const sel = d2.getByRole('button', { name: /Sélectionner|Choisir/ });
      log('sel', await sel.count(), JSON.stringify(await sel.allInnerTexts()));
      await clickAt(6, sel.last(), { dur: 0.3 });
      await sleep(800);
      await shot('retour_modale');
      await clickAt(7, dlg.getByRole('button', { name: 'Créer' }), { dur: 0.3 });
      await sleep(4000);
      await shot('edition');
      log('url', page.url());
      await clickAt(8, page.getByRole('button', { name: 'Ajouter un graphique' }), { dur: 0.3 });
      await sleep(2500);
      await shot('ajout');
      const side = page.getByRole('complementary').filter({ visible: true }).last();
      const item = (n) => side.getByRole('menuitem', { name: n, exact: true });
      log('items', await item('Nombre de comptes').count());
      const pos = async () => page.evaluate(() => [...document.querySelectorAll('[data-testid=dashcard-container]')].map(e => { const b = e.getBoundingClientRect(); return [e.innerText.split('\n')[0].slice(0,25), Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; }));
      let t = 9;
      for (const n of ['Nombre de comptes', "Chiffre d'affaires et commandes dans le temps", 'Somme du total par catégorie', 'Nombre cumulé de comptes']) {
        await clickAt(t++, item(n), { dur: 0.3 });
        await sleep(2500);
        log(n, JSON.stringify(await pos()));
        await shot('ajout_' + t);
      }
      const g = await page.getByTestId('dashboard-grid').boundingBox();
      log('grid', JSON.stringify(g));
      log('dashcard testids', JSON.stringify(await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-testid]')].map(e => e.dataset.testid))].filter(x => /dash|grid|card|resiz/i.test(x)))));
      log('resize', await page.locator('.react-resizable-handle').count());
    },
  };
};
