// embedding/chart : graphique en lecture seule intégré (rendu public d'une question)
const mb = require('../../mb.js'); const ids = require('./ids.json'); const fs = require('fs');
const LOC = 'docs/latest/embedding/images/static-question.png';
(async () => {
  const F = __dirname + '/ids_static.json';
  let id = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)).card : null;
  const vs = { 'graph.dimensions': ['CREATED_AT', 'CATEGORY'], 'graph.metrics': ['count'], 'graph.show_goal': true, 'graph.goal_value': 500,
    'graph.show_values': true, 'graph.x_axis.title_enabled': false, 'graph.y_axis.title_enabled': false,
    series_settings: { Doohickey: { display: 'area' } } };
  const dq = { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']],
    breakout: [['field', 13, { 'temporal-unit': 'quarter' }], ['field', 18, { 'source-field': 14 }]],
    filter: ['between', ['field', 13, null], '2026-01-01', '2028-12-31'] } };
  if (!id) id = (await mb.api('POST', '/card', { name: 'Commandes par catégorie de produit', display: 'line', collection_id: ids.col, visualization_settings: vs, dataset_query: dq })).id;
  else await mb.api('PUT', `/card/${id}`, { visualization_settings: vs, dataset_query: dq });
  fs.writeFileSync(F, JSON.stringify({ card: id }));
  const pub = await mb.api('POST', `/card/${id}/public_link`);
  const { page, fermer } = await mb.ouvrir({ largeur: 1214, hauteur: 420 });
  await page.goto(mb.url('/public/question/' + pub.uuid)); await mb.attendre(page, 2000);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/sq.png' });
  const leg = await page.getByText('Doohickey', { exact: true }).first().boundingBox();
  const p = await page.getByText('Propulsé par').boundingBox();
  await mb.capturer(page, { x: 0, y: leg.y - 14, width: 1214, height: p.y - 22 - (leg.y - 14) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
