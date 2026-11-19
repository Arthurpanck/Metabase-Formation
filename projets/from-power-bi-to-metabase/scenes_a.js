// exploration provisoire 3
module.exports = (M) => {
  const { shot, sleep, log, dump } = M;
  const P = () => M.page;
  const B = M.cfg.base;
  const tryc = async (n, f) => { try { await f(); } catch (e) { log('ERR', n, e.message.split('\n')[0]); } };
  return {
    async a_explore() {
      const page = P();
      await sleep(1500);
      await page.goto(B + '/admin/datamodel'); await sleep(2500);
      await tryc('acc', () => page.getByText('Accounts', { exact: true }).first().click());
      await sleep(2000);
      const carte = page.getByRole('main').getByText('Plan', { exact: true }).first();
      await tryc('plan', async () => { const b = await page.getByLabel('Plan', { exact: true }).first().boundingBox(); log(JSON.stringify(b)); await page.mouse.click(b.x + 400, b.y + 20); });
      await sleep(2000); await shot('tm_plan');
      await dump();
      await page.goto(B + '/'); await sleep(2500);
      await tryc('ajoutez', () => page.getByRole('link', { name: 'Ajoutez vos données' }).or(page.getByText('Ajoutez vos données')).first().click());
      await sleep(2000); await shot('ajoutez_vos_donnees');
      await dump();
      await page.goto(B + '/'); await sleep(2500);
      await tryc('plus', () => page.getByRole('button', { name: 'Ajouter des données' }).first().click());
      await sleep(1500); await shot('plus_donnees');
      await dump();
    },
  };
};
