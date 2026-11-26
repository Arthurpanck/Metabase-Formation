const mb = require('../../mb.js'); const fs = require('fs');
const IDS = '/tmp/images_fr/v2p_ids.json'; const ids = JSON.parse(fs.readFileSync(IDS));
(async () => {
  const s = await mb.api('GET', '/setting/enable-public-sharing'); console.log('public', s);
  const ex = (await mb.api('GET', `/collection/${ids.coll}/items?models=dataset`)).data.find(x => x.name === 'Modèle Factures');
  ids.m_factures = ex ? ex.id : (await mb.api('POST', '/card', { name: 'Modèle Factures', type: 'model', display: 'table', collection_id: ids.coll, visualization_settings: {}, dataset_query: { database: 2, type: 'query', query: { 'source-table': 12 } } })).id;
  const acts = await mb.api('GET', `/action?model-id=${ids.m_factures}`);
  for (const [kind, name] of [['row/create', 'Créer'], ['row/update', 'Mettre à jour'], ['row/delete', 'Supprimer']]) if (!acts.find(a => a.kind === kind)) await mb.api('POST', '/action', { type: 'implicit', kind, name, model_id: ids.m_factures });
  if (!acts.find(a => a.type === 'query')) {
    const q = 'update invoices\nSET plan = {{ plan }}\n[[,payment = {{payment}}]]\nWHERE id = {{ id }}';
    const tt = { plan: { id: 'plan', name: 'plan', 'display-name': 'Plan', type: 'text' }, payment: { id: 'payment', name: 'payment', 'display-name': 'Payment', type: 'number' }, id: { id: 'id', name: 'id', 'display-name': 'Id', type: 'number', required: true } };
    const a = await mb.api('POST', '/action', { type: 'query', name: 'Mettre à jour le forfait', model_id: ids.m_factures, database_id: 2,
      dataset_query: { database: 2, type: 'native', native: { query: q, 'template-tags': tt } },
      parameters: ['plan', 'payment', 'id'].map(k => ({ id: k, slug: k, name: tt[k]['display-name'], type: k === 'plan' ? 'string/=' : 'number/=', target: ['variable', ['template-tag', k]], required: k !== 'payment' })),
      visualization_settings: { type: 'button', fields: {
        id: { id: 'id', order: 0, fieldType: 'number', inputType: 'number', required: true, hidden: false },
        plan: { id: 'plan', order: 1, fieldType: 'string', inputType: 'select', valueOptions: ['Basic', 'Premium', 'Business'], required: true, hidden: false },
        payment: { id: 'payment', order: 2, fieldType: 'number', inputType: 'number', required: false, hidden: false } } } });
    ids.a_forfait = a.id;
  }
  ids.actions_f = (await mb.api('GET', `/action?model-id=${ids.m_factures}`)).map(a => [a.id, a.name, a.kind || a.type, a.public_uuid]);
  fs.writeFileSync(IDS, JSON.stringify(ids, null, 1)); console.log(ids.m_factures, ids.actions_f);
})().catch(e => { console.error(e); process.exit(1); });
