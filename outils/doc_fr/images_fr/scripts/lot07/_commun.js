const mb = require('../../mb.js');
const COLL = 10;
async function carte(name, query, display = 'table', vs = {}) {
  return mb.api('POST', '/card', { name, display, visualization_settings: vs, collection_id: COLL,
    dataset_query: { database: 1, type: 'query', query } });
}
async function union(...locs) {
  const bs = []; for (const l of locs) { const b = await l.boundingBox(); if (b) bs.push(b); }
  const x = Math.min(...bs.map(b => b.x)), y = Math.min(...bs.map(b => b.y));
  const X = Math.max(...bs.map(b => b.x + b.width)), Y = Math.max(...bs.map(b => b.y + b.height));
  return { x, y, width: X - x, height: Y - y };
}
module.exports = { mb, COLL, carte, union };
async function tableau(name, cartes, parameters = []) {
  const d = await mb.api('POST', '/dashboard', { name, collection_id: COLL });
  await mb.api('PUT', `/dashboard/${d.id}`, { parameters, dashcards: cartes.map((c, i) => ({ id: -1 - i, card_id: c.card_id,
    row: c.row, col: c.col, size_x: c.size_x, size_y: c.size_y, parameter_mappings: c.parameter_mappings || [], visualization_settings: c.vs || {} })) });
  return d;
}
module.exports.tableau = tableau;
