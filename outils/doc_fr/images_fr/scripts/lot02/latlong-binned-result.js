const { mb, carte } = require('./_c.js');
const LOC = 'docs/latest/questions/images/latlong-binned-result.png';
(async () => {
  const b = { binning: { strategy: 'bin-width', 'bin-width': 0.1 } };
  const card = await carte('Métrique par position', 'table', { 'source-table': 6,
    aggregation: [['aggregation-options', ['avg', ['field', 33, null]], { name: 'Métrique', 'display-name': 'Métrique' }]],
    breakout: [['field', 21, b], ['field', 57, b]], filter: ['between', ['field', 21, null], -87.25, -86.85] }, { 'table.pivot': false });
  const { page, fermer } = await mb.ouvrir({ largeur: 900, hauteur: 600, echelle: 2 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 1500);
  await page.mouse.move(890, 590);
  const h = page.getByTestId('header-cell');
  const a = await h.nth(0).boundingBox(), c = await h.nth(2).boundingBox();
  const rh = 36;
  await mb.capturer(page, { x: a.x, y: a.y - 4, width: c.x + c.width + 2 - a.x, height: a.height + 4 * rh + 6 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
