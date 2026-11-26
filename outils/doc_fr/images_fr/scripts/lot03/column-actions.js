const { mb, carte, tableau } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/column-actions.png';
(async () => {
  const card = await carte('Commandes', 'table', { 'source-table': 2 });
  const { page, fermer, haut } = await tableau(card.id, { largeur: 1100 });
  await page.getByTestId('table-header').getByText('Created At', { exact: true }).click(); await page.screenshot({ path: '/tmp/images_fr/lot03_explore.png' }); await page.waitForTimeout(800);
  await page.getByText('Distribution', { exact: true }).hover().catch(() => {}); await page.waitForTimeout(400);
  await mb.capturer(page, { x: haut.x, y: haut.y - 10, width: 1066, height: 306 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
