// tableaux de bord Product Detail et Orders Overview (custom-destinations) ; écrit cd.json
const { mb, carte, COLL } = require('./u.js'); const fs = require('fs');
(async () => {
  const c1 = await carte('Nom du produit', { 'source-table': 3, fields: [['field', 17, null]] }, 'scalar');
  const c2 = await carte('Nombre de commandes', { 'source-table': 2, aggregation: [['count']] }, 'scalar');
  const P = { id: 'pid', name: 'ID', slug: 'id', type: 'id', sectionId: 'id' };
  const d = await mb.api('POST', '/dashboard', { name: 'Product Detail', collection_id: COLL });
  await mb.api('PUT', `/dashboard/${d.id}`, { parameters: [P], dashcards: [
    { id: -1, card_id: c1.id, row: 0, col: 0, size_x: 12, size_y: 3, visualization_settings: {}, parameter_mappings: [{ parameter_id: 'pid', card_id: c1.id, target: ['dimension', ['field', 8, null]] }] },
    { id: -2, card_id: c2.id, row: 0, col: 12, size_x: 12, size_y: 3, visualization_settings: {}, parameter_mappings: [{ parameter_id: 'pid', card_id: c2.id, target: ['dimension', ['field', 14, null]] }] }] });
  const c3 = await carte('Orders', { 'source-table': 2 });
  const o = await mb.api('POST', '/dashboard', { name: 'Orders Overview', collection_id: COLL });
  const cb = { type: 'link', linkType: 'dashboard', targetId: d.id, parameterMapping: { pid: { id: 'pid', source: { type: 'column', id: 'PRODUCT_ID', name: 'Product ID' }, target: { type: 'parameter', id: 'pid' } } } };
  await mb.api('PUT', `/dashboard/${o.id}`, { dashcards: [{ id: -1, card_id: c3.id, row: 0, col: 0, size_x: 24, size_y: 9, parameter_mappings: [],
    visualization_settings: { column_settings: { '["name","PRODUCT_ID"]': { click_behavior: cb } } } }] });
  const r = { detail: d.id, overview: o.id }; fs.writeFileSync(__dirname + '/cd.json', JSON.stringify(r)); console.log(r);
})().catch(e => { console.error(e); process.exit(1); });
