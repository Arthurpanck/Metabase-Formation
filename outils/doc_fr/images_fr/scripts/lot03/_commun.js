const mb = require('../../mb.js');
const fs = require('fs'), path = require('path');
const F = path.join(__dirname, '.collection');
async function collection() {
  if (fs.existsSync(F)) return +fs.readFileSync(F, 'utf8');
  const c = await mb.api('POST', '/collection', { name: 'Visualisations (lot 03)', parent_id: null });
  fs.writeFileSync(F, String(c.id)); return c.id;
}
async function carte(name, display, query, vs = {}, type = 'query') {
  const cid = await collection();
  const dq = type === 'native' ? { database: 1, type: 'native', native: { query } } : { database: 1, type: 'query', query };
  return mb.api('POST', '/card', { name, display, visualization_settings: vs, collection_id: cid, dataset_query: dq });
}
function adhoc(query, display = 'table', vs = {}) {
  const j = { dataset_query: { database: 1, type: 'query', query }, display, visualization_settings: vs };
  return '/question#' + Buffer.from(JSON.stringify(j)).toString('base64');
}
async function union(...locs) {
  const bs = []; for (const l of locs) bs.push(await l.boundingBox());
  const x = Math.min(...bs.map(b => b.x)), y = Math.min(...bs.map(b => b.y));
  const X = Math.max(...bs.map(b => b.x + b.width)), Y = Math.max(...bs.map(b => b.y + b.height));
  return { x, y, width: X - x, height: Y - y };
}
function pad(b, m, mx) { return { x: b.x - m, y: b.y - m, width: b.width + 2 * m, height: b.height + 2 * m }; }
module.exports = { mb, collection, carte, adhoc, union, pad, LOT: 'lot03' };
// ouvre /question/id, panneau de réglages de la visualisation, onglet donné ; renvoie {page, fermer}
async function reglages(id, onglet, { largeur = 1300, hauteur = 760, sansEntete = false } = {}) {
  const o = await mb.ouvrir({ largeur, hauteur });
  const page = o.page;
  await page.goto(mb.url(`/question/${id}`)); await mb.attendre(page);
  await page.getByTestId('viz-settings-button').click(); await page.waitForTimeout(600);
  if (onglet) { await page.getByRole('tab', { name: onglet }).click(); await page.waitForTimeout(600); }
  if (sansEntete) { await page.evaluate(() => document.querySelectorAll('[data-testid=app-bar],[data-testid=qb-header]').forEach(e => e.style.setProperty('display', 'none', 'important')));
    await page.evaluate(() => { const c = [...document.querySelectorAll('div')].filter(d => (d.innerText || '').startsWith('Cette question est écrite en SQL') && d.offsetHeight < 80); c.sort((a, b) => b.offsetWidth - a.offsetWidth); if (c[0]) c[0].style.setProperty('display', 'none', 'important'); });
    await page.evaluate(() => document.querySelectorAll('[data-testid*=timeseries]').forEach(e => e.style.setProperty('visibility', 'hidden', 'important')));
    await page.waitForTimeout(1200); }
  return o;
}
async function zoneReglages(page, largeurMax, hauteurMax) {
  const side = await page.getByTestId('chartsettings-sidebar').boundingBox();
  const viz = await page.getByTestId('query-visualization-root').boundingBox();
  return { x: side.x, y: side.y, width: Math.min(largeurMax, viz.x + viz.width - side.x), height: Math.min(hauteurMax, side.height) };
}
module.exports.reglages = reglages; module.exports.zoneReglages = zoneReglages;
const PETS = `SELECT 'Dog' AS "Type", 'Corgi' AS "Subtype", 12 AS "Somme de quantité" UNION ALL SELECT 'Dog','Poodle',11 UNION ALL SELECT 'Dog','Bulldog',7 UNION ALL SELECT 'Dog','Husky',5 UNION ALL SELECT 'Cat','Persian',11 UNION ALL SELECT 'Cat','Bengal',8 UNION ALL SELECT 'Cat','Siamese',4 UNION ALL SELECT 'Bird','Parrot',9 UNION ALL SELECT 'Bird','Crow',5`;
module.exports.PETS = PETS;
// capture de l'éditeur (notebook) d'une carte : de « Données » jusqu'au-dessus de « Visualiser »
async function notebook(id, LOC, { largeur = 1010, hauteur = 900, haut = 20, bas = 30, droite = 0, hauteurFixe } = {}) {
  const { page, fermer } = await mb.ouvrir({ largeur, hauteur });
  await page.goto(mb.url(`/question/${id}/notebook`)); await mb.attendre(page);
  const h = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const b = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: h.x - 14, y: h.y - haut, width: largeur - (h.x - 14) - droite, height: hauteurFixe || (b.y - bas - (h.y - haut)) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
}
module.exports.notebook = notebook;
const PIVOT_Q = { 'source-table': 6, aggregation: [['sum', ['field', 33, null]], ['count']],
  breakout: [['field', 41, null], ['field', 43, null], ['field', 31, { 'temporal-unit': 'year' }]] };
const PIVOT_QF = Object.assign({}, PIVOT_Q, { filter: ['and', ['=', ['field', 41, null], 'Facebook', 'Google', 'Invite'], ['=', ['field', 43, null], 'Basic', 'Premium'],
  ['between', ['field', 31, { 'temporal-unit': 'year' }], '2023-01-01', '2024-12-31']] });
module.exports.PIVOT_Q = PIVOT_Q; module.exports.PIVOT_QF = PIVOT_QF;
const COUNTIF_Q = { 'source-table': 3, aggregation: [
  ['aggregation-options', ['count-where', ['=', ['get-year', ['field', 63, null]], 2028]], { name: 'Nombre cette année', 'display-name': 'Nombre cette année' }],
  ['aggregation-options', ['count-where', ['=', ['get-year', ['field', 63, null]], 2027]], { name: 'Nombre l’an dernier', 'display-name': 'Nombre l’an dernier' }]] };
module.exports.COUNTIF_Q = COUNTIF_Q;
// ouvre une carte enregistrée en tableau et renvoie {page, fermer, haut} (haut = boîte de l'en-tête du tableau)
async function tableau(id, { largeur = 1100, hauteur = 600 } = {}) {
  const o = await mb.ouvrir({ largeur, hauteur });
  await o.page.goto(mb.url(`/question/${id}`)); await mb.attendre(o.page, 1500);
  o.haut = await o.page.getByTestId('table-header').boundingBox();
  return o;
}
module.exports.tableau = tableau;
