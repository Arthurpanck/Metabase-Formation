// Crée la collection, les questions et le tableau de bord de films (base « My MongoDB » = id 3, movies = table 27).
const mb = require('../../mb.js'); const fs = require('fs');
const DB = 3, T = 27, F = { released: 266, rating: 290, rated: 270, title: 263, critic: 284, year: 272 };
const NATIF = `[
  {"$unwind": "$genres"},
  {
    "$group": {
      "_id": {
        "genres": "$genres"
      },
      "avg": {
        "$avg": "$runtime"
      }
    }
  },
  {
    "$project": {
      "_id": false,
      "genre": "$_id.genres",
      "avg": true
    }
  }
]`;
(async () => {
  const coll = await mb.api('POST', '/collection', { name: 'Films (MongoDB)', parent_id: null });
  const q = (name, display, query, vs = {}) => mb.api('POST', '/card', { name, display, collection_id: coll.id, visualization_settings: vs,
    dataset_query: { database: DB, type: 'query', query: Object.assign({ 'source-table': T }, query) } });
  const fl = id => ['field', id, null];
  const notes = await q('Note moyenne des films au fil des ans', 'line', {
    filter: ['time-interval', fl(F.released), -50, 'year'], aggregation: [['avg', fl(F.rating)]], breakout: [['field', F.released, { 'temporal-unit': 'year' }]] },
    { 'graph.show_trendline': true, 'graph.y_axis.auto_range': false, 'graph.y_axis.min': 6, 'graph.y_axis.max': 8, 'graph.dimensions': ['released'], 'graph.metrics': ['avg'] });
  const nb = await q('Nombre de films', 'scalar', { aggregation: [['count']] });
  const classif = await q('Films par classification TV', 'pie', { filter: ['not-null', fl(F.rated)], aggregation: [['count']], breakout: [fl(F.rated)] });
  const top = await q('Films les mieux notés', 'row', { aggregation: [['max', fl(F.rating)], ['max', fl(F.critic)]], breakout: [fl(F.title)],
    'order-by': [['desc', ['aggregation', 0]]], limit: 5 },
    { series_settings: { max: { title: 'Note IMDB' }, max_2: { title: 'Note Rotten Tomatoes' } }, 'graph.x_axis.title_text': 'Titre' });
  const duree = await mb.api('POST', '/card', { name: 'Durée moyenne par genre', display: 'bar', collection_id: coll.id,
    visualization_settings: { 'graph.dimensions': ['genre'], 'graph.metrics': ['avg'] },
    dataset_query: { database: DB, type: 'native', native: { query: NATIF, collection: 'movies' } } });
  const dash = await mb.api('POST', '/dashboard', { name: 'Tableau de bord des films', collection_id: coll.id });
  const dc = (id, card_id, col, row, size_x, size_y, vs = {}) => ({ id, card_id, col, row, size_x, size_y, parameter_mappings: [], visualization_settings: vs });
  await mb.api('PUT', `/dashboard/${dash.id}`, { dashcards: [
    dc(-1, nb.id, 0, 0, 10, 3), dc(-2, classif.id, 0, 3, 10, 7), dc(-3, top.id, 10, 0, 14, 10),
    dc(-4, duree.id, 0, 10, 12, 6, { 'card.title': 'Durée moyenne des films par genre' }), dc(-5, notes.id, 12, 10, 12, 6) ] });
  const ids = { coll: coll.id, notes: notes.id, nb: nb.id, classif: classif.id, top: top.id, duree: duree.id, dash: dash.id, F };
  fs.writeFileSync(__dirname + '/ids.json', JSON.stringify(ids, null, 1)); console.log(ids);
})().catch(e => { console.error(e); process.exit(1); });
