// Outils communs du lot01
const mb = require('../../mb.js');
const COL = 7;
const P = 'docs/latest/questions/images/';
async function carte(name, query, display = 'table', vs = {}, type = 'query') {
  const dq = type === 'native' ? { database: 1, type: 'native', native: query } : { database: 1, type: 'query', query };
  return mb.api('POST', '/card', { name, display, visualization_settings: vs, collection_id: COL, dataset_query: dq });
}
function adhoc(dq, display = 'table', vs = {}) {
  return mb.url('/question#' + Buffer.from(JSON.stringify({ dataset_query: dq, display, visualization_settings: vs })).toString('base64'));
}
// union de boîtes
function union(...bs) {
  bs = bs.filter(Boolean);
  const x = Math.min(...bs.map(b => b.x)), y = Math.min(...bs.map(b => b.y));
  const X = Math.max(...bs.map(b => b.x + b.width)), Y = Math.max(...bs.map(b => b.y + b.height));
  return { x, y, width: X - x, height: Y - y };
}
function pad(b, l, t = l, r = l, bo = t) { return { x: b.x - l, y: b.y - t, width: b.width + l + r, height: b.height + t + bo }; }
module.exports = { mb, COL, P, carte, adhoc, union, pad };
// Ouvre l'éditeur d'une carte et renvoie {page, fermer}
async function notebook(cardId, opts = {}) {
  const o = await mb.ouvrir({ largeur: 1200, hauteur: 1000, ...opts });
  await o.page.goto(mb.url(`/question/${cardId}/notebook`));
  await mb.attendre(o.page);
  return o;
}
async function boite(page, sel) { const l = typeof sel === 'string' ? page.getByTestId(sel) : sel; return l.first().boundingBox(); }
module.exports.notebook = notebook; module.exports.boite = boite;
// boîte d'une étape du notebook sans ses boutons d'action
async function etape(page, sel) {
  const st = typeof sel === 'string' ? page.locator(`[data-testid^="${sel}"]`).first() : sel;
  const b = await st.boundingBox();
  const ab = st.getByTestId('action-buttons');
  if (await ab.count()) { const a = await ab.first().boundingBox(); if (a && a.y > b.y) b.height = a.y - b.y - 8; }
  const pv = st.getByTestId('step-preview-button');
  return b;
}
module.exports.etape = etape;
function adhocNotebook(query, display = 'table') {
  return mb.url('/question/notebook#' + Buffer.from(JSON.stringify({ dataset_query: { database: 1, type: 'query', query }, display, visualization_settings: {} })).toString('base64'));
}
module.exports.adhocNotebook = adhocNotebook;
// Annotations : groups = [{ rows: [i0, i1], cols: [c0, c1], cible: [row, col], couleur }]
// (indices de lignes data-index et de cellules dans la ligne). Dessine un cadre arrondi autour du groupe,
// un cadre autour de la cellule cible et une flèche du groupe vers la cible.
async function annoter(page, groups, racine = 'body') {
  await page.evaluate(({ groups, racine }) => {
    const root = document.querySelector(racine) || document.body;
    const cell = (r, c) => { const row = root.querySelector(`[role="row"][data-index="${r}"]`); return row.querySelectorAll('[role="gridcell"]')[c].getBoundingClientRect(); };
    const div = (css) => { const d = document.createElement('div'); d.className = 'annot-l01'; d.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483647;box-sizing:border-box;' + css; document.body.appendChild(d); return d; };
    for (const g of groups) {
      const a = cell(g.rows[0], g.cols[0]), b = cell(g.rows[1], g.cols[1]);
      const x = a.left + 2, y = a.top + 2, w = b.right - a.left - 4, h = b.bottom - a.top - 4;
      div(`left:${x}px;top:${y}px;width:${w}px;height:${h}px;border:2px solid ${g.couleur};border-radius:8px`);
      if (g.cible) {
        const t = cell(g.cible[0], g.cible[1]);
        const tw = g.largeurCible || 60, tx = t.right - tw - 4, ty = t.top + 4, th = t.height - 8;
        div(`left:${tx}px;top:${ty}px;width:${tw}px;height:${th}px;border:2px solid ${g.couleur};border-radius:8px`);
        const cy = t.top + t.height / 2, x1 = x + w + 10, x2 = tx - 8;
        if (g.fleche !== false && x2 - x1 > 20) {
          div(`left:${x1}px;top:${cy - 1}px;width:${x2 - x1 - 6}px;height:2px;background:${g.couleur}`);
          div(`left:${x2 - 8}px;top:${cy - 5}px;width:0;height:0;border-top:5px solid transparent;border-bottom:5px solid transparent;border-left:9px solid ${g.couleur}`);
        }
      }
    }
  }, { groups, racine });
}
module.exports.annoter = annoter;
// Ouvre une question SQL non enregistrée (éditeur ouvert) et l'exécute
async function sql(query, tags = {}, opts = {}, display = 'table', parameters) {
  const o = await mb.ouvrir({ largeur: 1300, hauteur: 900, ...opts });
  const card = { dataset_query: { database: 1, type: 'native', native: { query, 'template-tags': tags } }, display, visualization_settings: {}, ...(parameters ? { parameters } : {}) };
  await o.page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(card)).toString('base64'))); await mb.attendre(o.page, 1200);
  if (opts.executer !== false) { await o.page.getByTestId('run-button').filter({ visible: true }).first().click().catch(() => {}); await mb.attendre(o.page, 1500); }
  return o;
}
function tag(name, o = {}) { return { id: require('crypto').randomUUID(), name, 'display-name': name, type: 'text', ...o }; }
module.exports.sql = sql; module.exports.tag = tag;
async function barreVariables(page) {
  await page.locator('[data-testid="native-query-editor-action-buttons"] .Icon-variable').first().click(); await page.waitForTimeout(1000);
}
module.exports.barreVariables = barreVariables;
function tagExtrait(nom, id) { return { [`snippet: ${nom}`]: { id: require('crypto').randomUUID(), name: `snippet: ${nom}`, 'display-name': `Snippet: ${nom}`, type: 'snippet', 'snippet-name': nom, 'snippet-id': id } }; }
module.exports.tagExtrait = tagExtrait;
