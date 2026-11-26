// data-permissions : page des permissions avec les groupes Canoes et Sailboats, All Users passé à « Non » (non enregistré)
// prérequis : node groupes.js creer
const mb = require('../../mb.js'); const { sansBandeau } = require('./perm-commun.js');
const LOC = 'cdn.metabase.com/learn/images/guide-to-data-permissions/data-perm-with-groups.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1512, hauteur: 600 });
  await page.goto(mb.url('/admin/permissions/data/database/1')); await mb.attendre(page, 1500);
  await sansBandeau(page);
  for (const g of ['All Users', 'Canoes', 'Sailboats']) {
    const ligne = page.getByRole('row').filter({ hasText: g });
    await ligne.getByText('Constructeur de requêtes et natif').click(); await page.waitForTimeout(700);
    await page.getByRole('option').filter({ hasText: /^Non$/ }).first().click(); await page.waitForTimeout(800);
  }
  const dlg = page.getByRole('dialog'); if (await dlg.count()) { console.log('dialogue :', (await dlg.first().innerText()).slice(0, 300)); }
  await page.mouse.move(1400, 550); await page.waitForTimeout(300);
  await mb.capturer(page, { x: 0, y: (await page.getByText('Données', { exact: true }).first().boundingBox()).y - 22, width: 1512, height: 433 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
