const { mb, adhoc, f } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/table.png';
(async () => {
  const q = { 'source-query': { 'source-table': 8, filter: ['and', ['>', f(64), 295], ['=', f(70), true]], aggregation: [['avg', f(64)]],
    breakout: [f(46), ['field', 71, { 'temporal-unit': 'month' }]], 'order-by': [['desc', ['aggregation', 0]], ['asc', ['field', 71, { 'temporal-unit': 'month' }]]] },
    filter: ['>', ['field', 'avg', { 'base-type': 'type/Float' }], 2000], aggregation: [['count']], breakout: [['field', 'PLAN', { 'base-type': 'type/Text' }]] };
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900 });
  await page.goto(adhoc(q, 'table'));
  await mb.attendre(page, 1500);
  await page.getByLabel('Basculer vers les données').click();
  await mb.attendre(page, 800);
  const nav = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 0, y: nav.y + nav.height, width: 877, height: 430 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
