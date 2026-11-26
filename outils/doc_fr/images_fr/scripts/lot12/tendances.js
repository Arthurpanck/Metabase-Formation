// how-to-read-trends : tableau de bord de graphiques sur une série de ventes synthétique ; node tendances.js [indices…]
const { mb, COLL } = require('./commun.js');
const P = 'cdn.metabase.com/learn/images/business-analysis-methods/';
(async () => {
  const src = await mb.api('POST', '/card', { name: 'Données de ventes', display: 'table', collection_id: COLL, visualization_settings: {},
    dataset_query: { database: 1, type: 'native', native: { query: require('fs').readFileSync(__dirname + '/ventes.sql', 'utf8'), 'template-tags': {} } } });
  const T = 'card__' + src.id;
  const f = (n, bt = 'type/Float') => ['field', n, { 'base-type': bt }];
  const date = u => ['field', 'Date', { 'base-type': 'type/Date', 'temporal-unit': u }];
  const nom = (agg, n) => ['aggregation-options', agg, { name: n, 'display-name': n }];
  const entre = (a, b) => ['between', ['field', 'Date', { 'base-type': 'type/Date' }], a, b];
  const sept_nov = entre('2025-09-01', '2025-11-30');
  const carte = (name, display, query, vs = {}) => mb.api('POST', '/card', { name, display, collection_id: COLL, visualization_settings: vs,
    dataset_query: { database: 1, type: 'query', query: { 'source-table': T, ...query } } });
  const couleur = (k, c, extra = {}) => ({ series_settings: { [k]: { color: c, ...extra } } });
  const combo = await carte('Ventes', 'combo', { filter: sept_nov, aggregation: [nom(['sum', f('Ventes')], 'Ventes'), nom(['sum', f('Unités')], 'Unités')], breakout: [date('day')] },
    { 'graph.dimensions': ['Date'], 'graph.metrics': ['Ventes', 'Unités'], 'graph.x_axis.title_text': 'Date',
      series_settings: { 'Ventes': { display: 'line', color: '#A989C5', axis: 'left', 'line.marker_enabled': false }, 'Unités': { display: 'bar', color: '#5B5C9E', axis: 'right' } } });
  const ligne = (q, cle, c, vs = {}) => carte(q.name, 'line', q.query, { 'graph.dimensions': ['Date'], 'graph.metrics': [cle], ...couleur(cle, c, { 'line.marker_enabled': false }), ...vs });
  const hausse = await ligne({ name: 'Ventes', query: { filter: sept_nov, aggregation: [nom(['sum', f('Ventes')], 'Ventes')], breakout: [date('day')] } }, 'Ventes', '#A989C5', { 'graph.x_axis.title_text': 'Date' });
  const baisse = await ligne({ name: 'Ventes', query: { filter: sept_nov, aggregation: [nom(['sum', f('Ventes en baisse')], 'Ventes')], breakout: [date('day')] } }, 'Ventes', '#88BF4D'.replace('88BF4D', '7FD1CC'), { 'graph.x_axis.title_text': 'Date' });
  const stable = await ligne({ name: 'Ventes', query: { filter: sept_nov, aggregation: [nom(['sum', f('Ventes stables')], 'Ventes')], breakout: [date('day')] } }, 'Ventes', '#EF8C8C', { 'graph.x_axis.title_text': 'Date' });
  const incompl = await ligne({ name: 'Ventes', query: { aggregation: [['sum', f('Ventes')]], breakout: [date('week')] } }, 'sum', '#84BB4C');
  const moyHebdo = await ligne({ name: 'Moyenne des ventes', query: { filter: sept_nov, aggregation: [nom(['avg', f('Ventes stables')], 'Moyenne des ventes')], breakout: [date('week')] } }, 'Moyenne des ventes', '#EF8C8C');
  const mobile = await carte('Moyenne mobile des ventes', 'line', { aggregation: [['sum', f('Ventes')], nom(['sum', f('Moyenne mobile')], 'Moyenne mobile des ventes sur 10 jours')], breakout: [date('day')] },
    { 'graph.dimensions': ['Date'], 'graph.metrics': ['sum', 'Moyenne mobile des ventes sur 10 jours'],
      series_settings: { sum: { color: '#DCDFE0', 'line.marker_enabled': false }, 'Moyenne mobile des ventes sur 10 jours': { color: '#A989C5', 'line.marker_enabled': false, 'line.size': 'L' } } });
  const tendance = await ligne({ name: 'Ventes', query: { filter: sept_nov, aggregation: [nom(['sum', f('Ventes')], 'Ventes')], breakout: [date('day')] } }, 'Ventes', '#84BB4C', { 'graph.show_trendline': true });
  const prix = await carte('Prix unitaire moyen par semaine', 'line', { filter: entre('2025-09-01', '2025-11-29'), aggregation: [['avg', f('Prix unitaire')]], breakout: [date('week')] },
    { 'graph.dimensions': ['Date'], 'graph.metrics': ['avg'], series_settings: { avg: { color: '#A989C5', 'line.marker_enabled': true } } });
  const zoom = await ligne({ name: 'Ventes', query: { filter: entre('2025-11-01', '2025-11-30'), aggregation: [nom(['sum', f('Ventes stables')], 'Ventes')], breakout: [date('day')] } }, 'Ventes', '#EF8C8C', { 'graph.x_axis.title_text': 'Date' });
  const L = [ // [carte, row, col, w, h]
    [combo, 0, 0, 12, 6], [mobile, 0, 12, 12, 6], [tendance, 6, 0, 12, 6], [prix, 6, 12, 11, 6],
    [hausse, 12, 0, 12, 6], [baisse, 12, 12, 12, 6], [stable, 18, 0, 12, 6], [combo, 18, 12, 12, 6],
    [incompl, 24, 0, 16, 6], [stable, 30, 0, 16, 6], [moyHebdo, 36, 0, 16, 6], [zoom, 42, 0, 16, 6]];
  const d = await mb.api('POST', '/dashboard', { name: 'Lire les tendances', collection_id: COLL });
  await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: L.map(([c, row, col, size_x, size_y], i) => ({ id: -1 - i, card_id: c.id, row, col, size_x, size_y, parameter_mappings: [], visualization_settings: {} })) });
  const { page, fermer } = await mb.ouvrir({ largeur: 1280, hauteur: 2600 });
  await page.goto(mb.url(`/dashboard/${d.id}`)); await mb.attendre(page, 4000);
  const cartes = page.locator('[data-testid="dashcard"]');
  const bs = []; for (let i = 0; i < await cartes.count(); i++) bs.push(await cartes.nth(i).boundingBox());
  bs.sort((a, b) => (a.y - b.y) || (a.x - b.x));
  const union = (...ix) => { const s = ix.map(i => bs[i]); const x = Math.min(...s.map(b => b.x)), y = Math.min(...s.map(b => b.y));
    return { x: x - 4, y: y - 4, width: Math.max(...s.map(b => b.x + b.width)) - x + 8, height: Math.max(...s.map(b => b.y + b.height)) - y + 8 }; };
  const cibles = { 45: ['trends-combined.webp', [0]], 49: ['trends-rolling-average.webp', [1]], 50: ['trends-trendline.webp', [2]], 51: ['trends-unit-prices.webp', [3]],
    46: ['trends-four-examples.webp', [4, 5, 6, 7]], 47: ['trends-incomplete-data.webp', [8]], 48: ['trends-level-of-detail.webp', [9, 10]], 52: ['trends-zoom.webp', [11]] };
  const voulu = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(cibles);
  for (const k of voulu) { const [n, ix] = cibles[k]; await mb.capturer(page, union(...ix), P + n); console.log(k, mb.comparer(P + n)); }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
