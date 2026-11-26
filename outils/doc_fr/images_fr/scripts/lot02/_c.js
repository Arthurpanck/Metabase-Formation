// commun lot02
const mb = require('../../mb.js');
const COLL = 6;
const j = (loc, s, n) => mb.journal('lot02', loc, s, n);
const q64 = o => '/question#' + Buffer.from(JSON.stringify(o)).toString('base64');
async function carte(name, display, query, vs = {}, type = 'query') {
  const dq = type === 'native' ? { database: 1, type: 'native', native: { query } } : { database: 1, type: 'query', query };
  return mb.api('POST', '/card', { name, display, visualization_settings: vs, collection_id: COLL, dataset_query: dq });
}
function union(...bs) { const x = Math.min(...bs.map(b => b.x)), y = Math.min(...bs.map(b => b.y));
  const X = Math.max(...bs.map(b => b.x + b.width)), Y = Math.max(...bs.map(b => b.y + b.height)); return { x, y, width: X - x, height: Y - y }; }
function pad(b, m) { return { x: b.x - m, y: b.y - m, width: b.width + 2 * m, height: b.height + 2 * m }; }
module.exports = { mb, COLL, j, q64, carte, union, pad };
