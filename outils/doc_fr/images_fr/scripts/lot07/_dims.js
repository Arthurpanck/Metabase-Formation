const mb = require('../../mb.js');
(async () => {
  const a = await mb.api('GET', '/card/9');
  const dims = a.dimensions.map(d => d.name === 'CREATED_AT' && d.default ? { ...d, 'default-temporal-unit': 'month' } : d);
  for (const id of process.argv.slice(2)) {
    await mb.api('PUT', '/card/' + id, { dimensions: dims, dimension_mappings: a.dimension_mappings });
    const c = await mb.api('GET', '/card/' + id);
    console.log(id, c.dimensions.length, !!c.dimensions.find(d => d.default));
  }
})().catch(e => { console.error(e.message); process.exit(1); });
