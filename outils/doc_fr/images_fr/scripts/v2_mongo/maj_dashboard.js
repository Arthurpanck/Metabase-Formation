// Ajuste couleurs et disposition du tableau de bord des films (après preparer.js).
const mb = require('../../mb.js'); const ids = require('./ids.json');
(async () => {
  const put = (id, vs) => mb.api('PUT', `/card/${id}`, { visualization_settings: vs });
  await put(ids.top, { series_settings: { max: { title: 'Note IMDB', color: '#509EE3' }, max_2: { title: 'Note Rotten Tomatoes', color: '#A6E7F3' } }, 'graph.x_axis.title_text': 'Titre', 'graph.y_axis.labels_enabled': true });
  await put(ids.classif, { 'pie.slice_threshold': 3.5, 'pie.show_legend': true, 'pie.percent_visibility': 'off',
    'pie.colors': { R: '#509EE3', 'PG-13': '#C7EAEA', PG: '#F2A86F', APPROVED: '#88BF4D', G: '#A989C5' } });
  await put(ids.duree, { 'graph.dimensions': ['genre'], 'graph.metrics': ['avg'], series_settings: { avg: { color: '#F2A86F' } } });
  const nv = (await mb.api('GET', `/card/${ids.notes}`)).visualization_settings;
  await put(ids.notes, Object.assign(nv, { series_settings: { avg: { color: '#A989C5' } } }));
  const d = await mb.api('GET', `/dashboard/${ids.dash}`);
  const pos = { [ids.nb]: [0, 0, 10, 3], [ids.classif]: [0, 3, 10, 7], [ids.top]: [10, 0, 14, 10], [ids.duree]: [0, 10, 12, 7], [ids.notes]: [12, 10, 12, 7] };
  await mb.api('PUT', `/dashboard/${ids.dash}`, { dashcards: d.dashcards.map(c => { const [col, row, size_x, size_y] = pos[c.card_id];
    return { id: c.id, card_id: c.card_id, col, row, size_x, size_y, parameter_mappings: [], visualization_settings: c.visualization_settings }; }) });
  console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
