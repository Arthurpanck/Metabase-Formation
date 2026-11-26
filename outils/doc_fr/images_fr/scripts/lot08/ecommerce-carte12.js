// Remplace, dans la copie FR, la carte « Revenue and orders over time » par une copie FR (titre de la barre Comportement au clic)
const mb = require('../../mb.js');
(async () => {
  const id = +process.argv[2];
  const d = await mb.api('GET', `/dashboard/${id}`);
  const dc = d.dashcards.find(c => c.card_id === 12); if (!dc) { console.log('déjà fait'); return; }
  const src = await mb.api('GET', '/card/12');
  const ex = (await mb.api('GET', '/collection/6/items?models=card')).data.find(x => x.name === 'Chiffre d’affaires et commandes dans le temps');
  const c = ex || await mb.api('POST', '/card', { name: 'Chiffre d’affaires et commandes dans le temps', display: src.display, collection_id: 6,
    visualization_settings: src.visualization_settings, dataset_query: src.dataset_query });
  const dashcards = d.dashcards.map(x => x.id === dc.id ? { ...x, card_id: c.id, parameter_mappings: x.parameter_mappings.map(m => ({ ...m, card_id: c.id })) } : x);
  await mb.api('PUT', `/dashboard/${id}`, { dashcards, tabs: d.tabs.map(t => ({ id: t.id, name: t.name })) });
  console.log('ok', c.id);
})().catch(e => { console.error(e); process.exit(1); });
