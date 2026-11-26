const { mb, adhoc } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/filters-drill-down.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(adhoc({ 'source-table': 2, filter: ['=', ['field', 1, { 'source-field': 11 }], 'TX'] }, 'table'));
  await mb.attendre(page, 1500);
  const nav = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 0, y: nav.y + nav.height, width: 331, height: 220 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
