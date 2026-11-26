// filters (SQL) : crée les questions SQL et les tableaux de bord du tutoriel dans la collection du lot (ids -> sf-ids.json)
const mb = require('../../mb.js'); const fs = require('fs');
const COL = 5;
const sqlCmd = `SELECT DATE_TRUNC('Month', CREATED_AT) AS "Created",\n       COUNT(*) AS "Number of orders"\nFROM orders\nWHERE {{created_at}}\nGROUP BY "Created"\nORDER BY "Created" ASC`;
const sqlProd = 'SELECT\n  *\nFROM\n  products\nWHERE {{category}}';
(async () => {
  const tCmd = { created_at: { id: '5f0c0a1e-1111-4000-8000-000000000013', name: 'created_at', 'display-name': 'Created At', type: 'dimension', dimension: ['field', 13, null], 'widget-type': 'date/all-options' } };
  const tProd = { category: { id: '5f0c0a1e-2222-4000-8000-000000000018', name: 'category', 'display-name': 'Category', type: 'dimension', dimension: ['field', 18, null], 'widget-type': 'string/=' } };
  const cCmd = await mb.api('POST', '/card', { name: 'Nombre de commandes par mois - SQL', collection_id: COL, display: 'line', visualization_settings: { 'graph.dimensions': ['Created'], 'graph.metrics': ['Number of orders'] },
    dataset_query: { database: 1, type: 'native', native: { query: sqlCmd, 'template-tags': tCmd } } });
  const cProd = await mb.api('POST', '/card', { name: 'Produits par catégorie', collection_id: COL, display: 'table', visualization_settings: {},
    dataset_query: { database: 1, type: 'native', native: { query: sqlProd, 'template-tags': tProd } } });
  const dA = await mb.api('POST', '/dashboard', { name: 'Tableau de bord avec widgets de filtre', collection_id: COL });
  const pA = { id: 'd47e0001', name: 'Filtre de date', slug: 'filtre_de_date', type: 'date/all-options', sectionId: 'date' };
  await mb.api('PUT', `/dashboard/${dA.id}`, { parameters: [pA], dashcards: [{ id: -1, card_id: cCmd.id, row: 0, col: 0, size_x: 24, size_y: 7,
    parameter_mappings: [{ parameter_id: pA.id, card_id: cCmd.id, target: ['dimension', ['template-tag', 'created_at']] }], visualization_settings: {} }] });
  const dB = await mb.api('POST', '/dashboard', { name: 'Tableau de bord avec question SQL et filtre déroulant', collection_id: COL });
  const pB = { id: 'ca7e0001', name: 'Category', slug: 'category', type: 'string/=', sectionId: 'string' };
  await mb.api('PUT', `/dashboard/${dB.id}`, { parameters: [pB], dashcards: [{ id: -1, card_id: cProd.id, row: 0, col: 0, size_x: 24, size_y: 8,
    parameter_mappings: [{ parameter_id: pB.id, card_id: cProd.id, target: ['dimension', ['template-tag', 'category']] }], visualization_settings: {} }] });
  const ids = { cCmd: cCmd.id, cProd: cProd.id, dA: dA.id, dB: dB.id };
  fs.writeFileSync(__dirname + '/sf-ids.json', JSON.stringify(ids)); console.log(ids);
})().catch(e => { console.error(e); process.exit(1); });
