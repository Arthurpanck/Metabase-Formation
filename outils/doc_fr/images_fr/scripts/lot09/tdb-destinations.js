// Tableaux de bord Orders Overview et Product Detail (page custom-destinations) -> ids
const mb = require('../../mb.js');
(async () => {
  const carte = (name, display, query, vs = {}) => mb.api('POST', '/card', { name, display, collection_id: 8, visualization_settings: vs, dataset_query: { database: 1, type: 'query', query } });
  const orders = await carte('Orders', 'table', { 'source-table': 2 });
  const etat = await carte('Orders by state', 'map', { 'source-table': 2, aggregation: [['count']], breakout: [['field', 1, { 'source-field': 11 }]] }, { 'map.type': 'region', 'map.region': 'us_states' });
  const titre = await carte('Nom du produit', 'scalar', { 'source-table': 3, fields: [['field', 17, null]], limit: 1 }, { 'scalar.field': 'TITLE' });
  const nb = await carte('Commandes contenant ce produit', 'scalar', { 'source-table': 2, aggregation: [['count']] });
  const pd = await mb.api('POST', '/dashboard', { name: 'Product Detail', collection_id: 8 });
  await mb.api('PUT', `/dashboard/${pd.id}`, { width: 'full', parameters: [{ id: 'pid', name: 'ID', slug: 'id', type: 'id', sectionId: 'id' }], dashcards: [
    { id: -1, card_id: titre.id, row: 0, col: 0, size_x: 12, size_y: 4, visualization_settings: {}, parameter_mappings: [{ parameter_id: 'pid', card_id: titre.id, target: ['dimension', ['field', 8, null], { 'stage-number': 0 }] }] },
    { id: -2, card_id: nb.id, row: 0, col: 12, size_x: 12, size_y: 4, visualization_settings: {}, parameter_mappings: [{ parameter_id: 'pid', card_id: nb.id, target: ['dimension', ['field', 14, null], { 'stage-number': 0 }] }] }] });
  const mk = async (lien) => {
    const oo = await mb.api('POST', '/dashboard', { name: 'Orders Overview', collection_id: 8 });
    const vs = lien ? { column_settings: { '["name","PRODUCT_ID"]': { click_behavior: { type: 'link', linkType: 'dashboard', targetId: pd.id, parameterMapping: {} } } } } : {};
    await mb.api('PUT', `/dashboard/${oo.id}`, { width: 'full', dashcards: [
      { id: -1, card_id: orders.id, row: 0, col: 0, size_x: 13, size_y: 6, visualization_settings: vs, parameter_mappings: [] },
      { id: -2, card_id: etat.id, row: 0, col: 13, size_x: 11, size_y: 6, visualization_settings: {}, parameter_mappings: [] }] });
    return oo.id;
  };
  console.log(JSON.stringify({ oo: await mk(false), ooLien: await mk(true), pd: pd.id, cartes: { orders: orders.id, etat: etat.id, titre: titre.id, nb: nb.id } }));
})().catch(e => { console.error(e); process.exit(1); });
