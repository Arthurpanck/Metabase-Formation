const { mb, carte } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/VisualizeChoices.png';
(async () => {
  const card = await carte('Commandes par mois et catégorie', 'area', { 'source-table': 2, aggregation: [['count']],
    breakout: [['field', 13, { 'temporal-unit': 'month' }], ['field', 18, { 'source-field': 14 }]] }, { 'stackable.stack_type': 'stacked' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1500, hauteur: 860 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 1200);
  await page.getByTestId('viz-type-button').click(); await page.waitForTimeout(900);
  await page.getByTestId('more-charts-toggle').click(); await page.waitForTimeout(700);
  await page.evaluate(() => document.querySelectorAll('[data-testid=app-bar],[data-testid=qb-header]').forEach(e => e.style.setProperty('display', 'none', 'important')));
  await page.waitForTimeout(1500);
  const side = await page.getByTestId('chart-type-sidebar').boundingBox();
  await mb.capturer(page, { x: side.x, y: side.y, width: 1477, height: 860 - side.y }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
