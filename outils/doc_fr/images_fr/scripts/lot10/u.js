// utilitaires du lot10
const mb = require('../../mb.js');
const COLL = 9;
const JOIN_P = { alias: 'Products', 'source-table': 3, condition: ['=', ['field', 14, null], ['field', 8, { 'join-alias': 'Products' }]], fields: 'all' };
const carte = (name, query, display = 'table', extra = {}) => mb.api('POST', '/card', { name, display, visualization_settings: {}, collection_id: COLL,
  dataset_query: { database: 1, type: 'query', query }, ...extra });
async function ouvrirSur(chemin, { largeur = 1280, hauteur = 1100, ms } = {}) {
  const o = await mb.ouvrir({ largeur, hauteur }); await o.page.goto(mb.url(chemin)); await mb.attendre(o.page, ms); return o;
}
async function boite(loc) { return loc.first().boundingBox(); }
function union(bs, p = 0) {
  const x = Math.min(...bs.map(b => b.x)) - p, y = Math.min(...bs.map(b => b.y)) - p;
  const X = Math.max(...bs.map(b => b.x + b.width)) + p, Y = Math.max(...bs.map(b => b.y + b.height)) + p;
  return { x: Math.max(0, x), y: Math.max(0, y), width: X - Math.max(0, x), height: Y - Math.max(0, y) };
}
async function fin(page, LOC, clip, fermer, note) {
  await mb.capturer(page, clip, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
}
module.exports = { mb, COLL, JOIN_P, carte, ouvrirSur, boite, union, fin };
// question non enregistrée ouverte dans l'éditeur
function hashQ(query, display = 'table') {
  return Buffer.from(JSON.stringify({ dataset_query: { database: 1, type: 'query', query }, display, visualization_settings: {} })).toString('base64');
}
const JOIN_R = { alias: 'Reviews', 'source-table': 4, condition: ['=', ['field', 8, { 'join-alias': 'Products' }], ['field', 65, { 'join-alias': 'Reviews' }]], fields: 'all' };
module.exports.hashQ = hashQ; module.exports.JOIN_R = JOIN_R;
