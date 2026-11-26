const mb = require('../../mb.js');
const COLL = 5;
function adhoc(query, display = 'table', vs = {}) {
  const j = { dataset_query: { database: 1, type: 'query', query }, display, visualization_settings: vs };
  return mb.url('/question#' + Buffer.from(JSON.stringify(j)).toString('base64'));
}
const INV = { ID: 68, ACCOUNT: 66, PAYMENT: 64, EXPECTED: 70, PLAN: 46, DATE: 71 };
const f = id => ['field', id, null];
const q295 = { 'source-table': 8, filter: ['>', f(64), 295], aggregation: [['avg', f(64)]], breakout: [f(46)] };
module.exports = { mb, COLL, adhoc, INV, f, q295 };
// capture de la vue question (sous la barre d'application)
async function vueQuestion(LOC, urlq, { largeur = 1509, hauteur = 870, avant } = {}) {
  const { page, fermer } = await mb.ouvrir({ largeur, hauteur });
  await page.goto(urlq);
  await mb.attendre(page, 1500);
  if (avant) await avant(page);
  const nav = await page.getByTestId('app-bar').boundingBox().catch(() => null);
  const y0 = nav ? nav.y + nav.height : 0;
  await mb.capturer(page, { x: 0, y: y0, width: largeur, height: hauteur - y0 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
}
module.exports.vueQuestion = vueQuestion;
function adhocNotebook(query, display = 'table') {
  const j = { dataset_query: { database: 1, type: 'query', query }, display, visualization_settings: {} };
  return mb.url('/question/notebook#' + Buffer.from(JSON.stringify(j)).toString('base64'));
}
module.exports.adhocNotebook = adhocNotebook;
// masque dans la barre latérale les collections des autres agents
async function masquerAutres(page, garder = ['Nos analyses', 'Votre collection personnelle', 'Examples']) {
  await page.evaluate(g => {
    for (const li of document.querySelectorAll('[data-testid="main-navbar-root"] [role="treeitem"]')) {
      const t = li.textContent.trim();
      if (/lot \d\d/.test(t) && !g.includes(t)) li.style.display = 'none';
    }
  }, garder);
}
module.exports.masquerAutres = masquerAutres;
const qSomme = { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]], breakout: [['field', 18, { 'source-field': 14 }]] };
const qSommeFiltre = { 'source-query': qSomme, filter: ['>', ['field', 'sum', { 'base-type': 'type/Float' }], 1000] };
module.exports.qSomme = qSomme; module.exports.qSommeFiltre = qSommeFiltre;
