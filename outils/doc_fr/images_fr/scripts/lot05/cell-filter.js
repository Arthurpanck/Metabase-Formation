const { mb, adhoc } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/cell-filter.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900 });
  await page.goto(adhoc({ 'source-table': 3, fields: [['field', 34, null], ['field', 44, null], ['field', 16, null], ['field', 63, null]] }, 'table'));
  await mb.attendre(page, 1500);
  const cell = page.getByTestId('cell-data').filter({ hasText: /^\d+\.\d+$/ }).nth(2);
  await cell.click();
  await mb.attendre(page, 800);
  const c = await cell.boundingBox();
  const pop = await page.getByTestId('click-actions-view').boundingBox().catch(() => null) || await page.locator('[data-position]').last().boundingBox();
  const x0 = Math.min(c.x, pop.x) - 230, y0 = c.y - 8;
  await mb.capturer(page, { x: x0, y: y0, width: 570, height: 230 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
