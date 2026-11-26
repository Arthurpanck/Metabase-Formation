// node notebook.js 58|59
const { mb } = require('./commun.js');
const CAS = {
  58: { loc: 'cdn.metabase.com/learn/images/dimensions-and-measures/average-price-by-category.png', q: { 'source-table': 3, aggregation: [['avg', ['field', 44, null]]], breakout: [['field', 18, null]] }, display: 'bar' },
  59: { loc: 'cdn.metabase.com/learn/images/dimensions-and-measures/filter-by-category-and-price.png', q: { 'source-table': 3, filter: ['and', ['!=', ['field', 18, null], 'Gizmo'], ['>', ['field', 44, null], 50]] }, display: 'table' } };
const C = CAS[process.argv[2]];
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: C.q }, display: C.display, visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 900 });
  await page.goto(mb.url('/question/notebook#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 1500);
  const h = await page.getByTestId('qb-header').boundingBox();
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: 0, y: h.y, width: 1100, height: bas.y + bas.height + 24 - h.y }, C.loc);
  console.log(mb.comparer(C.loc));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
