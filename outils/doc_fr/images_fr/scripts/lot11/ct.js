// compare-times : captures. node ct.js <mode> [x]
const mb = require('../../mb.js'); const ids = require('./ct-ids.json');
const D = 'cdn.metabase.com/learn/images/compare-times/';
const enc = o => Buffer.from(JSON.stringify(o)).toString('base64');
const yearExpr = ['case', [[['=', ['get-year', ['field', 13, null]], 2026], '2026'], [['=', ['get-year', ['field', 13, null]], 2027], '2027']]];
const qYear = { 'source-table': 2, expressions: { 'Année': yearExpr }, filter: ['not-null', ['expression', 'Année']], aggregation: [['count']],
  breakout: [['expression', 'Année'], ['field', 13, { 'temporal-unit': 'month-of-year' }]] };
(async () => {
  const [mode, x] = process.argv.slice(2);
  const L = { side: [1424, 1000], filter: [1460, 1000], yaxis: [1235, 980], orders: [1300, 700], custom: [1300, 950], bar: [1376, 900], overlay: [1380, 900] }[mode];
  const { page, fermer } = await mb.ouvrir({ largeur: L[0], hauteur: L[1] });
  const shot = async (loc, clip) => { if (x) { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return; } await mb.capturer(page, clip, D + loc); console.log(mb.comparer(D + loc)); };
  if (mode === 'side') { await page.goto(mb.url(`/dashboard/${ids.d}`)); await mb.attendre(page, 2500); await shot('side-by-side-dashboard.webp', { x: 180, y: 136, width: 1064, height: 700 }); }
  if (mode === 'filter') {
    await page.goto(mb.url(`/dashboard/${ids.d}`)); await mb.attendre(page, 2000);
    await page.getByLabel('Modifier le tableau de bord').first().click(); await page.waitForTimeout(1000);
    await page.getByText('Date 1', { exact: true }).first().click(); await page.waitForTimeout(1200);
    await shot('filter-for-left-column.webp', { x: 0, y: 0, width: 1460, height: 941 });
  }
  if (mode === 'orders') { await page.goto(mb.url(`/question/${ids.cO}/notebook`)); await mb.attendre(page, 1500); await shot('orders-per-month.png', { x: 0, y: 52, width: 1300, height: 600 }); }
  if (mode === 'custom') {
    await page.goto(mb.url('/question/notebook#' + enc({ dataset_query: { database: 1, type: 'query', query: qYear }, display: 'bar', visualization_settings: {} }))); await mb.attendre(page, 1500);
    const h = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
    const b = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
    await shot('custom-column-year.webp', { x: h.x - 20, y: h.y - 15, width: 1300 - (h.x - 20), height: b.y + b.height + 20 - (h.y - 15) });
  }
  if (mode === 'bar' || mode === 'overlay') {
    const c = await mb.api('POST', '/card', { name: 'Commandes par mois, 2026 et 2027', collection_id: 5, display: mode === 'bar' ? 'bar' : 'line',
      visualization_settings: { 'graph.dimensions': ['CREATED_AT', 'Année'], 'graph.metrics': ['count'] }, dataset_query: { database: 1, type: 'query', query: qYear } });
    await page.goto(mb.url(`/question/${c.id}`)); await mb.attendre(page, 2000);
    if (mode === 'bar') {
      await page.getByTestId('viz-settings-button').first().click(); await page.waitForTimeout(1000); }
    await page.mouse.move(2, L[1] - 3);
    await shot(mode === 'bar' ? 'bar-chart.png' : 'time-series-overlay.webp', { x: 0, y: 118, width: L[0], height: L[1] - 124 });
  }
  if (mode === 'yaxis') {
    // v65 : plus d'icône palette sur la carte du tableau de bord ; équivalent = réglages de la question, onglet Axes
    await page.goto(mb.url(`/question/${ids.cO}?date_1=2026-01-01~2026-12-31`)); await mb.attendre(page, 2000);
    const c = await mb.api('POST', '/card', { name: 'Commandes par mois', collection_id: 5, display: 'bar', visualization_settings: (await mb.api('GET', `/card/${ids.cO}`)).visualization_settings,
      dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]], filter: ['between', ['field', 13, null], '2026-01-01', '2026-12-31'] } } });
    await page.goto(mb.url(`/question/${c.id}`)); await mb.attendre(page, 2000);
    await page.getByTestId('viz-settings-button').first().click(); await page.waitForTimeout(1000);
    await page.getByText('Axes', { exact: true }).first().click(); await page.waitForTimeout(800);
    await page.getByText('Max', { exact: true }).first().evaluate(e => e.parentElement.scrollIntoView({ block: 'center' })); await page.waitForTimeout(400);
    await page.mouse.move(2, L[1] - 3);
    await shot('set-y-axis.png', { x: 0, y: 118, width: L[0], height: L[1] - 118 });
  }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
