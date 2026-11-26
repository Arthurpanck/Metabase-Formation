const mb = require('../../mb.js'); const fs = require('fs');
const IDS = '/tmp/images_fr/v2p_ids.json'; const ids = JSON.parse(fs.readFileSync(IDS));
(async () => {
  const cols = await mb.api('GET', '/collection');
  let c = cols.find(x => x.name === 'Vague 2 – Postgres et actions');
  if (!c) c = await mb.api('POST', '/collection', { name: 'Vague 2 – Postgres et actions', parent_id: null });
  ids.coll = c.id;
  async function modele(name, table) {
    const ex = (await mb.api('GET', `/collection/${c.id}/items?models=dataset`)).data.find(x => x.name === name);
    if (ex) return ex.id;
    const m = await mb.api('POST', '/card', { name, type: 'model', display: 'table', collection_id: c.id, visualization_settings: {}, dataset_query: { database: 2, type: 'query', query: { 'source-table': table } } });
    return m.id;
  }
  ids.m_comptes = await modele('Modèle Comptes', 9);
  ids.m_enquete = await modele('Modèle Enquête', 11);
  const acts = await mb.api('GET', `/action?model-id=${ids.m_comptes}`).catch(() => []);
  for (const [kind, name] of [['row/create', 'Créer'], ['row/update', 'Mettre à jour'], ['row/delete', 'Supprimer']]) {
    if (!acts.find(a => a.kind === kind)) { const a = await mb.api('POST', '/action', { type: 'implicit', kind, name, model_id: ids.m_comptes }); console.log('action', a.id, name); }
  }
  const acts2 = await mb.api('GET', `/action?model-id=${ids.m_enquete}`).catch(() => []);
  for (const [kind, name] of [['row/create', 'Créer'], ['row/update', 'Mettre à jour'], ['row/delete', 'Supprimer']]) if (!acts2.find(a => a.kind === kind)) await mb.api('POST', '/action', { type: 'implicit', kind, name, model_id: ids.m_enquete });
  ids.actions = (await mb.api('GET', `/action?model-id=${ids.m_comptes}`)).map(a => [a.id, a.name, a.kind]);
  fs.writeFileSync(IDS, JSON.stringify(ids, null, 1)); console.log(ids);
})().catch(e => { console.error(e); process.exit(1); });
