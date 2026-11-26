// data-cube : node cube.js 53|54|55|56
const { mb } = require('./commun.js');
const base = { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'year' }], ['field', 18, { 'source-field': 14 }]] };
const CAS = {
  53: { loc: 'cdn.metabase.com/learn/images/data-cube/filter-dice-gizmo.png', L: 900, H: 500, entete: true, h: 300,
    q: { ...base, filter: ['and', ['between', ['field', 13, null], '2026-01-01', '2027-12-31'], ['=', ['field', 18, { 'source-field': 14 }], 'Gizmo']] } },
  54: { loc: 'cdn.metabase.com/learn/images/data-cube/filter-doohickey.png', L: 760, H: 600, h: 232, q: { ...base, filter: ['=', ['field', 18, { 'source-field': 14 }], 'Doohickey'] } },
  55: { loc: 'cdn.metabase.com/learn/images/data-cube/orders-by-year-and-product-category.png', L: 740, H: 700, h: 333, q: base },
  56: { loc: 'cdn.metabase.com/learn/images/data-cube/pivot.png', L: 900, H: 600, h: 200, q: base, display: 'pivot' } };
const C = CAS[process.argv[2]];
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: C.q }, display: C.display || 'table', displayIsLocked: true, visualization_settings: C.display ? { 'pivot_table.column_split': { rows: ['CATEGORY'], columns: ['CREATED_AT'], values: ['count'] } } : { 'table.pivot': false } };
  const { page, fermer } = await mb.ouvrir({ largeur: C.L, hauteur: C.H });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 2500);
  await page.mouse.move(C.L - 5, C.H - 5);
  const r = C.entete ? await page.getByTestId('qb-header').boundingBox() : await page.getByTestId('visualization-root').boundingBox();
  await mb.capturer(page, { x: 0, y: r.y, width: C.L, height: C.h }, C.loc);
  console.log(mb.comparer(C.loc));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
