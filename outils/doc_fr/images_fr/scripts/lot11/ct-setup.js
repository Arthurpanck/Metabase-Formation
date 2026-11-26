// compare-times : questions « Commandes par mois », « Produits ajoutés par mois » et tableau de bord côte à côte (ids -> ct-ids.json)
const mb = require('../../mb.js'); const fs = require('fs');
const COL = 5;
(async () => {
  const vsBar = { 'graph.dimensions': ['CREATED_AT'], 'graph.metrics': ['count'], 'graph.goal_value': 500, 'graph.show_goal': true, 'graph.y_axis.auto_range': false, 'graph.y_axis.min': 0, 'graph.y_axis.max': 600 };
  const cO = await mb.api('POST', '/card', { name: 'Commandes par mois', collection_id: COL, display: 'bar', visualization_settings: vsBar,
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } } });
  const cP = await mb.api('POST', '/card', { name: 'Produits ajoutés par mois', collection_id: COL, display: 'line', visualization_settings: {},
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 3, aggregation: [['count']], breakout: [['field', 63, { 'temporal-unit': 'month' }]] } } });
  const d = await mb.api('POST', '/dashboard', { name: 'Comparaisons côte à côte', collection_id: COL });
  const P = [
    { id: 'aa000001', name: 'Date 1', slug: 'date_1', type: 'date/all-options', sectionId: 'date', default: '2026-01-01~2026-12-31' },
    { id: 'aa000002', name: 'Date 2', slug: 'date_2', type: 'date/all-options', sectionId: 'date', default: '2027-01-01~2027-12-31' },
    { id: 'aa000003', name: 'Category', slug: 'category', type: 'string/=', sectionId: 'string' } ];
  const txt = (id, row, col, sx, t) => ({ id, card_id: null, row, col, size_x: sx, size_y: 1, parameter_mappings: [],
    visualization_settings: { virtual_card: { name: null, display: 'text', visualization_settings: {}, dataset_query: {}, archived: false }, text: t, 'text.align_horizontal': 'center', 'text.align_vertical': 'middle', 'dashcard.background': false } });
  const map = (pid, cid, f) => ({ parameter_id: pid, card_id: cid, target: ['dimension', f] });
  const vert = { 'series_settings': { count: { color: '#88BF4D' } } };
  const dc = [
    txt(-1, 0, 0, 12, '## Date 1'), txt(-2, 0, 12, 12, '## Date 2'),
    { id: -3, card_id: cO.id, row: 1, col: 0, size_x: 12, size_y: 6, visualization_settings: {}, parameter_mappings: [map('aa000001', cO.id, ['field', 13, null]), map('aa000003', cO.id, ['field', 18, { 'source-field': 14 }])] },
    { id: -4, card_id: cO.id, row: 1, col: 12, size_x: 12, size_y: 6, visualization_settings: vert, parameter_mappings: [map('aa000002', cO.id, ['field', 13, null]), map('aa000003', cO.id, ['field', 18, { 'source-field': 14 }])] },
    txt(-5, 7, 0, 24, '## Aperçu des produits'),
    { id: -6, card_id: cP.id, row: 8, col: 0, size_x: 12, size_y: 6, visualization_settings: {}, parameter_mappings: [map('aa000001', cP.id, ['field', 63, null]), map('aa000003', cP.id, ['field', 18, null])] },
    { id: -7, card_id: cP.id, row: 8, col: 12, size_x: 12, size_y: 6, visualization_settings: vert, parameter_mappings: [map('aa000002', cP.id, ['field', 63, null]), map('aa000003', cP.id, ['field', 18, null])] } ];
  await mb.api('PUT', `/dashboard/${d.id}`, { parameters: P, dashcards: dc });
  const ids = { cO: cO.id, cP: cP.id, d: d.id }; fs.writeFileSync(__dirname + '/ct-ids.json', JSON.stringify(ids)); console.log(ids);
})().catch(e => { console.error(e); process.exit(1); });
