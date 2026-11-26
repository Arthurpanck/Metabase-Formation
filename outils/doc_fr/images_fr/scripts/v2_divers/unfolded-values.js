// Table Postgres table_avec_json dépliée (base 2 de 3003) : une colonne par clé JSON.
const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/unfolded-values.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: 600 });
  page.setDefaultTimeout(60000);
  await page.goto(mb.url('/table/24')); await mb.attendre(page, 2500);
  if (await page.locator('[data-testid="main-navbar-root"]').isVisible().catch(() => false)) { await page.locator('header button').first().click(); await page.waitForTimeout(1200); }
  await page.mouse.move(1100, 500);
  const hdr = await page.getByTestId('qb-header').boundingBox();
  const filtre = await page.getByRole('button', { name: 'Filtre' }).boundingBox();
  await mb.capturer(page, { x: hdr.x, y: hdr.y, width: Math.min(742, filtre.x - 12), height: 241 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
