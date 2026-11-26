// utilitaires du lot 13 : collection 27 « Lot 13 – Notions de données et IA »
const mb = require('../../mb.js');
const COLL = 27;
async function carte(name, def) {
  const items = (await mb.api('GET', `/collection/${COLL}/items?models=card&models=dataset&models=metric`)).data;
  const ex = items.find(i => i.name === name);
  if (ex) return mb.api('PUT', `/card/${ex.id}`, { ...def, name });
  return mb.api('POST', '/card', { visualization_settings: {}, ...def, name, collection_id: COLL });
}
module.exports = { COLL, carte };
