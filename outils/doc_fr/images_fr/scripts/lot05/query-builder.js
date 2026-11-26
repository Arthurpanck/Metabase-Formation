const { mb, adhocNotebook } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/query-builder.png';
(async () => {
  const q = { 'source-table': 2,
    joins: [{ alias: 'Products', 'source-table': 3, condition: ['=', ['field', 14, null], ['field', 8, { 'join-alias': 'Products' }]], fields: 'all' }],
    filter: ['=', ['field', 18, { 'join-alias': 'Products' }], 'Gadget', 'Gizmo'],
    aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] };
  const { page, fermer } = await mb.ouvrir({ largeur: 1065, hauteur: 1000 });
  await page.goto(adhocNotebook(q, 'line'));
  await mb.attendre(page, 1500);
  const nav = await page.getByTestId('app-bar').boundingBox();
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: 0, y: nav.y + nav.height, width: 1065, height: bas.y + bas.height + 30 - (nav.y + nav.height) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
