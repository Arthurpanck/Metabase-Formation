// getting-started/summarize : moyenne des notes (Reviews)
const { mb, adhoc, adhocNotebook } = require('./commun.js');
const CAT = ['field', 18, { 'source-field': 65 }], MOIS = ['field', 55, { 'temporal-unit': 'month' }];
const Q = {
  'avg-rating': { 'source-table': 4, aggregation: [['avg', ['field', 19, null]]] },
  'avg-rating-by-category': { 'source-table': 4, aggregation: [['avg', ['field', 19, null]]], breakout: [CAT] },
  'avg-rating-by-category-and-month': { 'source-table': 4, aggregation: [['avg', ['field', 19, null]]], breakout: [CAT, MOIS] },
};
async function etape(nom, w, h) {
  const LOC = `docs/latest/getting-started/images/${nom}.png`;
  const { page, fermer } = await mb.ouvrir({ largeur: 1000, hauteur: 800 });
  await page.goto(adhocNotebook(Q[nom]));
  await mb.attendre(page, 1200);
  const s = await page.getByTestId('step-summarize-0-0').boundingBox();
  const st = page.getByTestId('step-summarize-0-0');
  const a = await st.getByTestId('aggregate-step').boundingBox(), b = await st.getByTestId('breakout-step').boundingBox();
  const bas = Math.max(a.y + a.height, b.y + b.height);
  await mb.capturer(page, { x: s.x - 18, y: s.y - 40, width: s.width + 80, height: bas + 16 - (s.y - 40) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
}
async function vue(nom, q, display, w, h, { pied = true } = {}) {
  const LOC = `docs/latest/getting-started/images/${nom}.png`;
  const { page, fermer } = await mb.ouvrir({ largeur: w, hauteur: h + 52 });
  await page.goto(adhoc(Q[q], display));
  await mb.attendre(page, 2500);
  let hh = h;
  if (!pied) { const f = await page.getByTestId('view-footer').boundingBox(); hh = f.y - 52; }
  await mb.capturer(page, { x: 0, y: 52, width: w, height: hh }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
}
module.exports = { etape, vue };
if (require.main === module) (async () => {
  const quoi = process.argv[2] || 'tout'; // tout | etapes | vues
  if (quoi === 'tout' || quoi === 'etapes') {
  await etape('avg-rating', 760, 149);
  await etape('avg-rating-by-category', 780, 138);
  await etape('avg-rating-by-category-and-month', 780, 168); }
  if (quoi === 'tout' || quoi === 'vues') {
  await vue('avg-rating-viz', 'avg-rating', 'scalar', 920, 472);
  await vue('avg-rating-by-category-viz', 'avg-rating-by-category', 'bar', 920, 472);
  await vue('avg-rating-by-category-and-month-viz', 'avg-rating-by-category-and-month', 'line', 940, 560, { pied: false }); }
})().catch(e => { console.error(e); process.exit(1); });
