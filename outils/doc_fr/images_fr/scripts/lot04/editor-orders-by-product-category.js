const { mb, LOT, carte } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/editor-orders-by-product-category.png';
(async () => {
  const c = await carte('Commandes par catégorie de produit', { 'source-table': 2, aggregation: [['count']], breakout: [['field', 18, { 'source-field': 14 }], ['field', 13, { 'temporal-unit': 'month' }]] }, 'line');
  const { page, fermer } = await mb.ouvrir({ largeur: 1040, hauteur: 1100 });
  await page.goto(mb.url(`/question/${c.id}/notebook`));
  await mb.attendre(page);
  await page.getByTestId('step-preview-button').last().click();
  await mb.attendre(page, 1200);
  const haut = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  const W = 1012;
  await mb.capturer(page, { x: haut.x - 27, y: haut.y - 30, width: W, height: bas.y + bas.height + 14 - (haut.y - 30) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
