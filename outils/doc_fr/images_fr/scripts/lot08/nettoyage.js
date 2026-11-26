// Nettoyage après les captures du lot 08 (contenu visible par les autres agents)
const mb = require('../../mb.js');
(async () => {
  const cols = await mb.api('GET', '/collection');
  const agd = cols.find(c => c.name === 'Automatically Generated Dashboards' && c.location === '/');
  if (agd) { await mb.api('PUT', `/collection/${agd.id}`, { archived: true }); console.log('collection archivée', agd.id); }
  const sn = (await mb.api('GET', '/native-query-snippet')).find(s => s.name === 'Commandes de gizmos et gadgets');
  if (sn) { await mb.api('PUT', `/native-query-snippet/${sn.id}`, { archived: true }); console.log('extrait archivé', sn.id); }
  const m = (await mb.api('GET', '/collection/6/items?models=dataset')).data.find(x => x.name === 'Modèle Personnes');
  if (m) { const idx = await mb.api('GET', `/model-index?model_id=${m.id}`).catch(() => []);
    for (const i of idx) await mb.api('DELETE', `/model-index/${i.id}`).catch(e => console.log(e.message.slice(0, 100)));
    await mb.api('PUT', `/card/${m.id}`, { archived: true }); console.log('modèle archivé', m.id); }
  const u = ((await mb.api('GET', '/user?query=lot08')).data || []).find(x => x.email === 'lot08.lecteur@example.com');
  if (u) { await mb.api('DELETE', `/user/${u.id}`); console.log('utilisateur désactivé', u.id); }
  console.log((await mb.api('GET', '/permissions/group')).map(g => g.name).join(', '));
})().catch(e => { console.error(e); process.exit(1); });
