// Construit le tableau de bord « Filtrage croisé » (cartes de la page cross-filtering) ; options : relierEtatPartout, comportements, titre
const mb = require('../../mb.js');
const ETAT = ['field', 1, { 'source-field': 11 }], CAT = ['field', 18, { 'source-field': 14 }];
const q = (name, display, query, vs = {}) => mb.api('POST', '/card', { name, display, collection_id: 8, visualization_settings: vs,
  dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, ...query } } });
module.exports = async function ({ titre = 'Filtrage croisé', relierEtatPartout = false, relierCatPartout = false, comportements = true, textes = true, avecCategorie = true, filtres = true } = {}) {
  const A = await q('Orders by State', 'map', { aggregation: [['count']], breakout: [ETAT] }, { 'map.type': 'region', 'map.region': 'us_states' });
  const B = await q('Orders by Product Category', 'bar', { aggregation: [['count']], breakout: [CAT] });
  const C = await q('Nombre de commandes', 'scalar', { aggregation: [['count']] });
  const D = await q('Orders per month', 'line', { aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] });
  const E = await q('Orders', 'table', {});
  const d = await mb.api('POST', '/dashboard', { name: titre, collection_id: 8 });
  let parameters = [{ id: 'etat01', name: 'State', slug: 'state', type: 'string/=', sectionId: 'location' }];
  if (avecCategorie) parameters.push({ id: 'cat01', name: 'Category', slug: 'category', type: 'string/=', sectionId: 'string' });
  if (!filtres) parameters = [];
  const map = (card, id) => {
    const m = []; if (!filtres) return m;
    if (relierEtatPartout || card.id !== A.id) m.push({ parameter_id: 'etat01', card_id: card.id, target: ['dimension', ETAT, { 'stage-number': 0 }] });
    if (avecCategorie && (relierCatPartout || card.id !== B.id)) m.push({ parameter_id: 'cat01', card_id: card.id, target: ['dimension', CAT, { 'stage-number': 0 }] });
    return m;
  };
  const cb = (param, col, name) => comportements ? { click_behavior: { type: 'crossfilter', parameterMapping: comportements === 'vides' ? {} : { [param]: { id: param, source: { type: 'column', id: col, name }, target: { type: 'parameter', id: param } } } } } : {};
  const texte = t => ({ virtual_card: { name: null, display: 'text', visualization_settings: {}, dataset_query: {}, archived: false }, text: t });
  let n = -1; const dc = [];
  if (textes) {
    dc.push({ id: n--, card_id: null, row: 0, col: 0, size_x: 13, size_y: 2, parameter_mappings: [], visualization_settings: texte('Cliquez sur un État pour mettre à jour le filtre **State**.') });
    dc.push({ id: n--, card_id: null, row: 0, col: 13, size_x: 11, size_y: 2, parameter_mappings: [], visualization_settings: texte('Cliquez sur une catégorie pour mettre à jour le filtre **Category**.') });
  }
  const r0 = textes ? 2 : 0;
  dc.push({ id: n--, card_id: A.id, row: r0, col: 0, size_x: 13, size_y: 6, parameter_mappings: map(A), visualization_settings: cb('etat01', 'STATE', 'State') });
  dc.push({ id: n--, card_id: B.id, row: r0, col: 13, size_x: 11, size_y: 6, parameter_mappings: map(B), visualization_settings: avecCategorie ? cb('cat01', 'CATEGORY', 'Category') : {} });
  dc.push({ id: n--, card_id: C.id, row: r0 + 6, col: 0, size_x: 5, size_y: 6, parameter_mappings: map(C), visualization_settings: {} });
  dc.push({ id: n--, card_id: D.id, row: r0 + 6, col: 5, size_x: 19, size_y: 6, parameter_mappings: map(D), visualization_settings: {} });
  dc.push({ id: n--, card_id: E.id, row: r0 + 12, col: 0, size_x: 24, size_y: 5, parameter_mappings: map(E), visualization_settings: {} });
  await mb.api('PUT', `/dashboard/${d.id}`, { parameters, dashcards: dc });
  return { id: d.id, cartes: { A: A.id, B: B.id, C: C.id, D: D.id, E: E.id } };
};
if (require.main === module) module.exports(JSON.parse(process.argv[2] || '{}')).then(r => console.log(JSON.stringify(r))).catch(e => { console.error(e); process.exit(1); });
