const mb = require('../../mb.js');
(async () => {
  const cols = await mb.api('GET', '/collection');
  let c = cols.find(c => c.name === 'Exploration et modélisation (lot 6)');
  if (!c) c = await mb.api('POST', '/collection', { name: 'Exploration et modélisation (lot 6)', parent_id: null });
  console.log('collection', c.id);
  const v = await mb.api('GET', '/session/properties'); console.log(v.version);
})().catch(e => { console.error(e); process.exit(1); });
