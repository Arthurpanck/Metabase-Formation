const { mb, carte, reglages } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/sunburst-metric-options.png';
(async () => {
  const card = await carte('Somme de Total par 3 regroupements', 'pie', { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]],
    filter: ['and', ['=', ['field', 30, { 'source-field': 11 }], 'Affiliate', 'Organic', 'Search'], ['between', ['field', 13, { 'temporal-unit': 'year' }], '2025-01-01', '2027-12-31']],
    breakout: [['field', 13, { 'temporal-unit': 'year' }], ['field', 18, { 'source-field': 14 }], ['field', 30, { 'source-field': 11 }]] },
    { 'pie.show_labels': true, 'pie.show_legend': false, column_settings: { '["name","sum"]': { number_style: 'currency', currency: 'USD', currency_style: 'symbol', decimals: 4 } } });
  const { page, fermer } = await reglages(card.id, 'Données', { largeur: 1300, hauteur: 1000 });
  await page.evaluate(() => document.querySelector('[data-testid=app-bar]').style.setProperty('display', 'none', 'important')); await page.waitForTimeout(1000);
  await page.getByTestId('chartsettings-sidebar').locator('.Icon-ellipsis').first().click(); await page.waitForTimeout(800);
  const h = await page.getByTestId('qb-header').boundingBox();
  const pop = await page.locator('[data-position]').filter({ hasText: 'Style de séparateur' }).last().boundingBox(); console.log(pop, h);
  await mb.capturer(page, { x: 0, y: Math.max(0, Math.min(h.y + 10, pop.y - 15)), width: 1180, height: 825 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
