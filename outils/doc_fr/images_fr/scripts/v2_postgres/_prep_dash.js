const mb = require('../../mb.js'); const fs = require('fs');
const IDS = '/tmp/images_fr/v2p_ids.json'; const ids = JSON.parse(fs.readFileSync(IDS));
(async () => {
  let d = (await mb.api('GET', `/collection/${ids.coll}/items?models=dashboard`)).data.find(x => x.name === 'Application de comptes');
  if (!d) d = await mb.api('POST', '/dashboard', { name: 'Application de comptes', collection_id: ids.coll });
  ids.dash = d.id;
  await mb.api('PUT', `/dashboard/${d.id}`, {
    parameters: [{ id: 'pid', name: 'ID', slug: 'id', type: 'id', sectionId: 'id' }],
    dashcards: [{ id: -1, card_id: ids.m_comptes, row: 0, col: 0, size_x: 16, size_y: 8, visualization_settings: {}, parameter_mappings: [] }] });
  fs.writeFileSync(IDS, JSON.stringify(ids, null, 1)); console.log(d.id);
})().catch(e => { console.error(e); process.exit(1); });
