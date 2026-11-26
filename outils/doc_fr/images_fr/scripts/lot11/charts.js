// chart-guide : graphiques avec barre latérale des réglages (Données). node charts.js <mode> [x]
const mb = require('../../mb.js');
const D = 'cdn.metabase.com/learn/images/guide-to-charts/';
const J = { alias: 'Products', 'source-table': 3, condition: ['=', ['field', 14, null], ['field', 8, { 'join-alias': 'Products' }]], fields: 'none' };
const funnelSql = `SELECT 'Prospection' AS "Étape", 3901 AS "Opportunités"
UNION ALL SELECT 'Qualification', 3714
UNION ALL SELECT 'Proposition', 3231
UNION ALL SELECT 'Négociation', 2972
UNION ALL SELECT 'Conclusion', 1588
UNION ALL SELECT 'Signée', 737`;
const M = {
  bubble: { loc: 'bubble-chart.png', l: 1219, h: 820, name: 'Commandes par prix et note', display: 'scatter',
    q: { 'source-table': 2, joins: [J], aggregation: [['count']], breakout: [['field', 44, { 'join-alias': 'Products' }], ['field', 16, { 'join-alias': 'Products' }]] },
    vs: { 'graph.dimensions': ['PRICE'], 'graph.metrics': ['count'], 'scatter.bubble': 'RATING' } },
  combo: { loc: 'combo-chart.png', l: 1219, h: 820, name: 'Note moyenne et commandes par trimestre', display: 'combo',
    q: { 'source-table': 2, joins: [J], aggregation: [['avg', ['field', 16, { 'join-alias': 'Products' }]], ['count']], breakout: [['field', 13, { 'temporal-unit': 'quarter' }]] },
    vs: { 'graph.dimensions': ['CREATED_AT'], 'graph.metrics': ['avg', 'count'], series_settings: { avg: { display: 'line' }, count: { display: 'bar', axis: 'right' } } } },
  donut: { loc: 'donut-chart.png', l: 1253, h: 740, name: 'Produits par catégorie', display: 'pie',
    q: { 'source-table': 3, aggregation: [['count']], breakout: [['field', 18, null]], filter: ['=', ['field', 18, null], 'Doohickey', 'Widget'] }, vs: {} },
  choro: { loc: 'choropleth.png', l: 1127, h: 720, name: 'Personnes par État', display: 'map',
    q: { 'source-table': 1, aggregation: [['count']], breakout: [['field', 1, null]] }, vs: { 'map.type': 'region', 'map.region': 'us_states', 'map.dimension': 'STATE', 'map.metric': 'count' } },
  funnel: { loc: 'funnel.png', l: 934, h: 700, name: 'Entonnoir des ventes', display: 'funnel', native: funnelSql, vs: { 'funnel.dimension': 'Étape', 'funnel.metric': 'Opportunités' }, nosettings: true },
};
(async () => {
  const [mode, x] = process.argv.slice(2); const m = M[mode];
  const dq = m.native ? { database: 1, type: 'native', native: { query: m.native, 'template-tags': {} } } : { database: 1, type: 'query', query: m.q };
  const c = await mb.api('POST', '/card', { name: m.name, collection_id: 5, display: m.display, visualization_settings: m.vs, dataset_query: dq });
  const { page, fermer } = await mb.ouvrir({ largeur: m.l, hauteur: m.h + 180 });
  await page.goto(mb.url(`/question/${c.id}`)); await mb.attendre(page, 2500);
  if (!m.nosettings) { await page.getByTestId('viz-settings-button').first().click(); await page.waitForTimeout(1200); }
  await page.mouse.move(2, m.h + 170); await page.waitForTimeout(300);
  if (x) { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  const cible = m.nosettings ? page.getByTestId('query-visualization-root') : { x: 0, y: 118, width: m.l, height: m.h - 50 };
  await mb.capturer(page, cible, D + m.loc);
  console.log(mb.comparer(D + m.loc)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
