const { mb, P, adhoc } = require('./commun.js');
const LOC = P + 'view-the-sql.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1340, hauteur: 800 });
  await page.goto(adhoc({ database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } }, 'line'));
  await mb.attendre(page);
  await page.getByTestId('notebook-button').click(); await mb.attendre(page);
  await page.locator('[data-testid="qb-header-action-panel"] button').filter({ hasNotText: /Visualisation|Sauvegarder/ }).first().click();
  await page.mouse.move(600, 700); await mb.attendre(page, 1500);
  await mb.capturer(page, { x: 0, y: 54, width: 1340, height: 740 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
