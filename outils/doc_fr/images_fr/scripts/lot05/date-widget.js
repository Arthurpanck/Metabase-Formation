const { mb, adhoc } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/date-widget.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 560 });
  await page.goto(adhoc({ 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]], filter: ['time-interval', ['field', 13, null], -6, 'month'] }, 'line'));
  await mb.attendre(page, 3000);
  const ft = await page.getByTestId('view-footer').boundingBox();
  await mb.capturer(page, { x: 0, y: 150, width: 1100, height: ft.y - 150 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
