// Table Postgres table_avec_json (base 2 de 3003), dépliage JSON désactivé : la colonne JSON brute s'affiche.
const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/table-with-json-column.png';
(async () => {
  await mb.api('PUT', '/field/211', { json_unfolding: false, visibility_type: 'normal' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1000, hauteur: 600 });
  page.setDefaultTimeout(60000);
  await page.goto(mb.url('/table/24')); await mb.attendre(page, 2000);
  const nav = page.locator('[data-testid="main-navbar-root"]');
  if (await nav.isVisible().catch(() => false)) { await page.locator('header button').first().click(); await page.waitForTimeout(1200); }
  const hdr = await page.getByTestId('qb-header').boundingBox();
  const lignes = await page.locator('[data-testid="table-root"], [data-testid="TableInteractive-root"]').first().boundingBox().catch(() => null);
  console.log(hdr, lignes);
  await mb.capturer(page, { x: hdr.x, y: hdr.y, width: hdr.width, height: 232 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
