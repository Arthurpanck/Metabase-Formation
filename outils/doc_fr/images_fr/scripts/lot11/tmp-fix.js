const mb = require('../../mb.js');
(async () => {
  const sql = `SELECT DATE(CREATED_AT, 'start of month') AS "Created",\n       COUNT(*) AS "Number of orders"\nFROM orders\nWHERE {{created_at}}\nGROUP BY "Created"\nORDER BY "Created" ASC`;
  const tCmd = { created_at: { id: '5f0c0a1e-1111-4000-8000-000000000013', name: 'created_at', 'display-name': 'Created At', type: 'dimension', dimension: ['field', 13, null], 'widget-type': 'date/all-options' } };
  await mb.api('PUT', '/card/170', { dataset_query: { database: 1, type: 'native', native: { query: sql, 'template-tags': tCmd } }, visualization_settings: {} });
  const r = await mb.api('POST', '/card/170/query', {});
  console.log(r.status, r.data && r.data.cols.map(c => c.name + ':' + c.base_type), r.data && r.data.rows.slice(0, 2));
})().catch(e => console.log(e.message.slice(0, 600)));
