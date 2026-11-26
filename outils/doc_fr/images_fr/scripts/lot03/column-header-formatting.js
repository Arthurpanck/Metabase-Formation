const { mb, carte, tableau } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/column-header-formatting.png';
(async () => {
  const card = await carte('Tous les produits', 'table', { 'source-table': 3 });
  const { page, fermer, haut } = await tableau(card.id, { largeur: 1100, hauteur: 600 });
  await page.getByTestId('table-header').getByText('Title', { exact: true }).click(); await page.waitForTimeout(800);
  const pop = page.locator('[data-position]').filter({ hasText: 'Distribution' }).last();
  await pop.locator('.Icon-gear').first().hover(); await page.waitForTimeout(800);
  await mb.capturer(page, { x: haut.x, y: haut.y, width: 1053, height: 293 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
