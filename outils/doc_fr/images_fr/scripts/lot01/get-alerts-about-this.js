const { mb, P, carte, union } = require('./commun.js');
const LOC = P + 'get-alerts-about-this.png';
(async () => {
  const c = await carte('Chiffre d’affaires et commandes dans le temps', { 'source-table': 2,
    aggregation: [['aggregation-options', ['sum', ['field', 5, null]], { name: 'CA', 'display-name': 'Chiffre d’affaires' }], ['aggregation-options', ['count'], { name: 'Commandes', 'display-name': 'Commandes' }]],
    breakout: [['field', 13, { 'temporal-unit': 'quarter' }]] }, 'combo',
    { 'graph.dimensions': ['CREATED_AT'], 'graph.metrics': ['CA', 'Commandes'],
      series_settings: { CA: { display: 'line', color: '#88BF4D' }, Commandes: { display: 'bar', color: '#7172AD', axis: 'right' } }, 'graph.y_axis.title_text': '', 'graph.x_axis.title_text': '' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 600 });
  await page.goto(mb.url(`/question/${c.id}`)); await mb.attendre(page, 1500);
  await page.locator('[data-testid="qb-header-action-panel"] [aria-label="Menu des actions"], [data-testid="qb-header-action-panel"] button:has(.Icon-ellipsis)').last().click().catch(async () => {
    await page.getByTestId('qb-header-action-panel').locator('button').last().click(); });
  await page.waitForTimeout(800);
  const item = page.getByRole('menuitem', { name: /alerte/i }).first();
  await item.hover(); await page.waitForTimeout(500);
  const m = await page.getByRole('menu').boundingBox();
  const hd = await page.getByTestId('qb-header').boundingBox();
  await mb.capturer(page, { x: hd.x + 8, y: hd.y, width: m.x + m.width + 6 - (hd.x + 8), height: 409 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
