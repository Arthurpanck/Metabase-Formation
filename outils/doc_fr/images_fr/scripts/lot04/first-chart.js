const { mb, LOT } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/first-chart.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 8, filter: ['>', ['field', 64, null], 295], aggregation: [['avg', ['field', 64, null]]], breakout: [['field', 46, null]] } }, display: 'bar', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1509, hauteur: 814 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64')));
  await mb.attendre(page, 2000);
  const h = await page.getByTestId('qb-header').first().boundingBox();
  await mb.capturer(page, { x: h.x, y: h.y, width: 1509 - h.x, height: 814 - h.y }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
