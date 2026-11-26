// prépare les tableaux de bord « Filtre lié » (linking-filters) ; écrit lf.json
const { mb, carte, COLL } = require('./u.js');
const fs = require('fs');
(async () => {
  const c = await carte('People', { 'source-table': 1 }, 'map', { visualization_settings: { 'map.type': 'pin', 'map.latitude_column': 'LATITUDE', 'map.longitude_column': 'LONGITUDE' } });
  const mk = async (params) => {
    const d = await mb.api('POST', '/dashboard', { name: 'Filtre lié', collection_id: COLL });
    const pm = params.map(p => ({ parameter_id: p.id, card_id: c.id, target: ['dimension', ['field', p.id === 'st' ? 1 : 53, null]] }));
    await mb.api('PUT', `/dashboard/${d.id}`, { parameters: params, dashcards: [{ id: -1, card_id: c.id, row: 0, col: 0, size_x: 24, size_y: 9, parameter_mappings: pm, visualization_settings: {} }] });
    return d.id;
  };
  const st = { id: 'st', name: 'State', slug: 'state', type: 'string/=', sectionId: 'location' };
  const ci = { id: 'ci', name: 'City', slug: 'city', type: 'string/=', sectionId: 'location' };
  const r = { card: c.id, d0: await mk([]), d1: await mk([st, ci]), d2: await mk([{ ...st, filteringParameters: ['ci'] }, { ...ci, filteringParameters: ['st'] }]) };
  fs.writeFileSync(__dirname + '/lf.json', JSON.stringify(r)); console.log(r);
})().catch(e => { console.error(e); process.exit(1); });
