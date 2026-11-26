// same-page : référence des données, détails de la table Orders
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/same-page/orders-table-details.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 700 });
  await page.goto(mb.url('/reference/databases/1/tables/2')); await mb.attendre(page, 1500);
  const nav = page.locator('[data-testid="main-navbar-root"]');
  if (await nav.isVisible().catch(() => false)) { await page.locator('header button').first().click(); await page.waitForTimeout(800); }
  const crumbs = await page.getByText('Détails', { exact: true }).first().boundingBox();
  const carte = await page.getByText('Voir les données brutes pour Orders').boundingBox();
  const modif = await page.getByRole('button', { name: 'Modifier' }).boundingBox();
  const x = Math.max(0, crumbs.x - 60);
  await mb.capturer(page, { x, y: 56, width: modif.x + modif.width + 24 - x, height: carte.y + carte.height + 60 - 56 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
