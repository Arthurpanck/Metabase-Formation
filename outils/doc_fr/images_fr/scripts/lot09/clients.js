// Cartes « Liste des clients » (People joint à Orders, sommes Total / Discount par client) ; node clients.js -> ids
const mb = require('../../mb.js');
const JOIN = [{ alias: 'Orders', 'source-table': 2, fields: 'all', condition: ['=', ['field', 4, null], ['field', 11, { 'join-alias': 'Orders' }]] }];
const requete = (breakout = true) => ({ database: 1, type: 'query', query: { 'source-table': 1, joins: JOIN,
  ...(breakout ? { aggregation: [['sum', ['field', 5, { 'join-alias': 'Orders' }]], ['sum', ['field', 3, { 'join-alias': 'Orders' }]]],
    breakout: [['field', 4, null], ['field', 7, null], ['field', 48, null], ['field', 51, null], ['field', 53, null], ['field', 1, null], ['field', 61, null], ['field', 50, { 'temporal-unit': 'month' }]] } : {}) } });
const FORMAT = { column_settings: {
    '["name","sum"]': { column_title: 'Total dépensé', show_mini_bar: true, currency_in_header: false, number_style: 'currency', currency: 'USD' },
    '["name","sum_2"]': { column_title: 'Total des remises', show_mini_bar: true, currency_in_header: false, number_style: 'currency', currency: 'USD' } },
  'table.column_formatting': [
    { id: 0, columns: ['sum'], type: 'single', operator: '>', value: 1000, color: '#509EE3', highlight_row: true },
    { id: 1, columns: ['sum_2'], type: 'single', operator: '>', value: 30, color: '#EF8C8C', highlight_row: true }] };
module.exports = { JOIN, requete, FORMAT };
if (require.main === module) (async () => {
  const brut = await mb.api('POST', '/card', { name: 'Liste des clients (brouillon)', display: 'table', collection_id: 8, visualization_settings: {}, dataset_query: requete() });
  const fmt = await mb.api('POST', '/card', { name: 'Liste des clients', display: 'table', collection_id: 8, visualization_settings: FORMAT, dataset_query: requete() });
  console.log(JSON.stringify({ brut: brut.id, fmt: fmt.id }));
})().catch(e => { console.error(e); process.exit(1); });
