const { mb, COLL } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/metrics.png';
(async () => {
  let c = (await mb.api('GET', '/collection')).find(x => x.name === 'Métriques de l’entreprise');
  if (!c) { c = await mb.api('POST', '/collection', { name: 'Métriques de l’entreprise', parent_id: COLL });
  await mb.api('POST', '/card', { name: 'Nombre de produits', type: 'metric', display: 'scalar', collection_id: c.id, collection_position: 1, visualization_settings: {},
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 3, aggregation: [['count']] } } });
  await mb.api('POST', '/card', { name: 'Chiffre d’affaires mensuel', type: 'metric', display: 'line', collection_id: c.id, collection_position: 2,
    visualization_settings: { 'graph.dimensions': ['CREATED_AT'], 'graph.metrics': ['sum'] },
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } } }); }
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900 });
  await page.goto(mb.url(`/collection/${c.id}`));
  await mb.attendre(page, 2500);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/metrics_full.png' });
  await mb.capturer(page, { x: 350, y: 52, width: 930, height: 245 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
