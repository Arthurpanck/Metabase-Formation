// multi-aggregation : viz-weekly-totals-by-category (question ad hoc complète) et viz-filtered-summary (graphique seul, sans Widget)
const mb = require('../../mb.js');
const D = 'cdn.metabase.com/learn/images/multi-aggregation/';
const join = { alias: 'Products', 'source-table': 3, condition: ['=', ['field', 14, null], ['field', 8, { 'join-alias': 'Products' }]], fields: 'all' };
const base = { 'source-table': 2, joins: [join], aggregation: [['count']],
  breakout: [['field', 13, { 'temporal-unit': 'week' }], ['field', 18, { 'join-alias': 'Products' }]] };
const enc = o => Buffer.from(JSON.stringify(o)).toString('base64');
(async () => {
  const quoi = process.argv[2] || 'tout';
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 770 });
  if (quoi !== 'filtre') {
    await page.goto(mb.url('/question#' + enc({ dataset_query: { database: 1, type: 'query', query: base }, display: 'line', visualization_settings: {} })));
    await mb.attendre(page, 1500);
    await mb.capturer(page, { x: 0, y: 52, width: 1100, height: 718 }, D + 'viz-weekly-totals-by-category.png');
    console.log(mb.comparer(D + 'viz-weekly-totals-by-category.png'));
  }
  if (quoi !== 'semaine') {
    const q = { 'source-query': base, filter: ['!=', ['field', 'CATEGORY', { 'base-type': 'type/Text', 'join-alias': 'Products' }], 'Widget'] };
    const { page: p2 } = { page };
    await page.setViewportSize({ width: 1100, height: 760 });
    await page.goto(mb.url('/question#' + enc({ dataset_query: { database: 1, type: 'query', query: q }, display: 'line', visualization_settings: {} })));
    await mb.attendre(page, 1500);
    const viz = page.getByTestId('query-visualization-root');
    const b = await viz.boundingBox();
    await mb.capturer(page, { x: b.x, y: b.y, width: b.width, height: Math.min(b.height, b.width / 2.02) }, D + 'viz-filtered-summary.png');
    console.log(mb.comparer(D + 'viz-filtered-summary.png'));
  }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
