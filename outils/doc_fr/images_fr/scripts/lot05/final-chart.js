const { mb, reqFinale } = require('./cc.js');
const { adhoc } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/final-chart.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1500, hauteur: 900 });
  await page.goto(adhoc(reqFinale(), 'area', { 'stackable.stack_type': 'stacked', 'graph.dimensions': ['Hour of day', 'URL Path'], 'graph.metrics': ['count'], 'line.interpolate': 'cardinal' }));
  await mb.attendre(page, 2000);
  await page.getByTestId('viz-settings-button').click();
  await mb.attendre(page, 1200);
  const nav = await page.getByTestId('app-bar').boundingBox();
  const q = await page.getByTestId('qb-filters-panel').boundingBox();
  await mb.capturer(page, { x: 0, y: q.y, width: 1500, height: 900 - q.y }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
