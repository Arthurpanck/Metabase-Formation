const { mb, COLL } = require('./_commun.js');
(async () => {
  const mk = (name, agg) => mb.api('POST', '/card', { name, type: 'metric', display: 'line', visualization_settings: {}, collection_id: COLL,
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [agg], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } } });
  const a = await mk('Chiffre d’affaires', ['sum', ['field', 5, null]]);
  const b = await mk('Nombre de commandes', ['count']);
  const c = await mk('Commandes, somme de Total', ['sum', ['field', 5, null]]);
  console.log(a.id, b.id, c.id);
})().catch(e => { console.error(e); process.exit(1); });
