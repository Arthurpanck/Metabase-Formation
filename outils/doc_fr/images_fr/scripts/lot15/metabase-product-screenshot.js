// index : capture produit — tableau de bord « Statistiques de l'entreprise » dans la collection Croissance
const mb = require('../../mb.js'); const ids = require('./ids.json'); const fs = require('fs');
const LOC = 'docs/latest/images/metabase-product-screenshot.png';
const F = (id, o = null) => ['field', id, o];
(async () => {
  const FI = __dirname + '/ids_stats.json';
  let d = fs.existsSync(FI) ? JSON.parse(fs.readFileSync(FI)).dash : null;
  if (!d) {
    const q = (name, display, table, query, vs = {}) => mb.api('POST', '/card', { name, display, collection_id: ids.col, visualization_settings: vs,
      dataset_query: { database: 1, type: 'query', query: { 'source-table': table, ...query } } }).then(c => c.id);
    const between = (f) => ['between', F(f), '2028-10-01', '2029-03-31'];
    const c = [
      await q('Chiffre d’affaires', 'smartscalar', 2, { aggregation: [['sum', F(5)]], breakout: [F(13, { 'temporal-unit': 'week' })] }),
      await q('Clients au total', 'smartscalar', 1, { aggregation: [['count']], breakout: [F(50, { 'temporal-unit': 'month' })] }),
      await q('Visiteurs', 'area', 7, { aggregation: [['count']], breakout: [F(35, { 'temporal-unit': 'week' })] }, { 'graph.x_axis.title_enabled': false, 'graph.y_axis.title_enabled': false }),
      await q('Chiffre d’affaires entreprise par offre', 'pie', 8, { aggregation: [['sum', F(64)]], breakout: [F(46)] }),
      await q('Rétention nette du chiffre d’affaires (NRR)', 'bar', 8, { aggregation: [['count']], breakout: [F(71, { 'temporal-unit': 'month' })], filter: ['between', F(71), '2021-01-01', '2022-12-31'] }, { 'graph.x_axis.title_enabled': false, 'graph.y_axis.title_enabled': false, 'graph.colors': ['#88BF4D'], series_settings: { count: { color: '#88BF4D' } } }),
      await q('Résultats des périodes d’essai', 'bar', 6, { aggregation: [['count']], breakout: [F(31, { 'temporal-unit': 'month' }), F(38)], filter: ['between', F(31), '2021-01-01', '2022-12-31'] }, { 'stackable.stack_type': 'stacked', 'graph.x_axis.title_enabled': false, 'graph.y_axis.title_enabled': false }),
      await q('Clients', 'row', 6, { aggregation: [['count']], breakout: [F(43)] }, { 'graph.x_axis.title_enabled': false, 'graph.y_axis.title_enabled': false }),
      await q('Utilisateurs de l’intégration', 'scalar', 6, { aggregation: [['count']], filter: ['=', F(42), true] }),
    ];
    d = (await mb.api('POST', '/dashboard', { name: 'Statistiques de l’entreprise', collection_id: ids.col, width: 'full' })).id;
    const dc = (i, cid, row, col, sx, sy) => ({ id: -i, card_id: cid, row, col, size_x: sx, size_y: sy, parameter_mappings: [], visualization_settings: {} });
    await mb.api('PUT', `/dashboard/${d}`, { width: 'full', dashcards: [
      dc(1, c[0], 0, 0, 6, 4), dc(2, c[1], 4, 0, 6, 4), dc(3, c[2], 0, 6, 18, 8),
      dc(4, c[3], 8, 0, 6, 9), dc(5, c[4], 8, 6, 9, 5), dc(6, c[5], 8, 15, 9, 5), dc(7, c[6], 13, 6, 9, 4), dc(8, c[7], 13, 15, 9, 4)] });
    fs.writeFileSync(FI, JSON.stringify({ dash: d, cards: c }));
  }
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 933, echelle: 1668 / 1300 });
  await page.goto(mb.url(`/dashboard/${d}`)); await mb.attendre(page, 2500);
  await mb.capturer(page, null, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
