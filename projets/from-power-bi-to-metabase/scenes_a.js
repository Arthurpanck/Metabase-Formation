// exploration provisoire 2
module.exports = (M) => {
  const { shot, sleep, log, dump } = M;
  const P = () => M.page;
  const B = M.cfg.base;
  const tryc = async (n, f) => { try { await f(); } catch (e) { log('ERR', n, e.message.split('\n')[0]); } };
  return {
    async a_explore() {
      const page = P();
      await sleep(1500);
      // table Analytic Events depuis la page des bases
      await page.goto(B + '/browse/databases/1'); await sleep(2000);
      await tryc('ae', () => page.getByRole('main').getByText('Analytic Events', { exact: true }).first().click());
      await sleep(3000); await shot('table_ae');
      await tryc('gear', () => page.getByRole('button', { name: 'Paramètres' }).last().click());
      await sleep(600);
      await tryc('admin', () => page.getByRole('menuitem', { name: /^Admin/ }).or(page.getByText('Admin', { exact: true })).first().click());
      await sleep(2500); await shot('admin');
      await tryc('tm', () => page.getByRole('navigation', { name: 'Barre de navigation' }).getByRole('link', { name: 'Métadonnées des tables' }).click());
      await sleep(2500); await shot('tm');
      await tryc('sdb', () => page.getByRole('main').getByText('Sample Database', { exact: true }).first().click());
      await sleep(1500); await shot('tm_sdb_clic');
      await tryc('sdb2', () => page.getByText('Sample Database', { exact: true }).first().click());
      await sleep(1500); await shot('tm_sdb_clic2');
      await tryc('acc', () => page.getByText('Accounts', { exact: true }).first().click());
      await sleep(2500); await shot('tm_accounts');
      await dump();
      await tryc('plan', () => page.getByText('Plan', { exact: true }).first().click());
      await sleep(2000); await shot('tm_plan');
      await dump();
    },
  };
};
