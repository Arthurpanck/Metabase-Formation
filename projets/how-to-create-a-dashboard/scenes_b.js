// exploration provisoire
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  async function api(method, chemin, data) {
    const r = await P().request.fetch(M.cfg.base + '/api' + chemin, { method, data });
    if (!r.ok()) throw new Error(`${method} ${chemin} -> ${r.status()} ${(await r.text()).slice(0, 300)}`);
    const t = await r.text(); return t ? JSON.parse(t) : null;
  }
  let DID;
  return {
    async b_amorce() {
      const page = P();
      const d = await api('POST', '/dashboard', { name: "Tableau de bord d'exemple", collection_id: 5 });
      DID = d.id;
      await api('PUT', `/dashboard/${d.id}`, { dashcards: [
        { id: -1, card_id: 44, col: 0, row: 0, size_x: 12, size_y: 6 },
        { id: -2, card_id: 48, col: 12, row: 0, size_x: 12, size_y: 6 },
        { id: -3, card_id: 49, col: 0, row: 6, size_x: 12, size_y: 6 },
        { id: -4, card_id: 42, col: 12, row: 6, size_x: 12, size_y: 6 } ], tabs: [] });
      await page.goto(M.cfg.base + `/dashboard/${d.id}`);
      await page.getByTestId('dashcard').nth(3).waitFor({ timeout: 30000 });
      await sleep(1000);
      await page.getByLabel('Modifier le tableau de bord').click();
      await page.locator('[aria-label="Ajouter des questions"]').first().click();
      await sleep(1500); await shot('panneau');
    },
    async b_explo() {
      const page = P();
      const T = page.getByRole('button', { name: 'Ajouter un titre ou une zone de texte' });
      await clickAt(1, T); await shot('menuT'); await M.dump();
      await page.getByRole('menuitem').first().click().catch(e => log('menuitem', e.message));
      await sleep(800); await shot('apres_titre');
      await page.keyboard.type('Analyse des ventes', { delay: 30 });
      await sleep(300); await shot('titre_tape');
      await T.click(); await sleep(500);
      await page.getByRole('menuitem').nth(1).click().catch(e => log('menuitem2', e.message));
      await sleep(800); await shot('apres_texte');
      const n = await page.getByTestId('dashcard').count(); log('dashcards', n);
      const last = page.getByTestId('dashcard').last();
      log('last box', JSON.stringify(await last.boundingBox()));
      await last.click(); await sleep(300);
      await page.keyboard.type('# titre 1', { delay: 30 });
      await page.keyboard.press('Enter');
      await page.keyboard.type('Ce tableau de bord porte sur les ventes', { delay: 30 });
      await sleep(300); await shot('texte_tape');
      await page.mouse.click(700, 860); await sleep(500); await shot('clic_dehors');
      await page.mouse.wheel(0, 600); await sleep(800); await shot('defile');
      for (const c of await page.getByTestId('dashcard').all()) log('card', JSON.stringify(await c.boundingBox()));
    },
  };
};
