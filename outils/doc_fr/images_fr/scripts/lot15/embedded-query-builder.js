// embedding/query-builder : éditeur de requêtes (Products, Nombre par Created At: Mois)
const mb = require('../../mb.js'); const ids = require('./ids.json'); const fs = require('fs');
const LOC = 'docs/latest/embedding/images/embedded-query-builder.png';
(async () => {
  const F = __dirname + '/ids_qb.json';
  let id = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)).card : null;
  if (!id) id = (await mb.api('POST', '/card', { name: 'Produits créés au fil du temps', display: 'line', collection_id: ids.col, visualization_settings: {},
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 3, aggregation: [['count']], breakout: [['field', 63, { 'temporal-unit': 'month' }]] } } })).id;
  fs.writeFileSync(F, JSON.stringify({ card: id }));
  const { page, fermer } = await mb.ouvrir({ largeur: 1000, hauteur: 900 });
  await page.goto(mb.url(`/question/${id}/notebook`)); await mb.attendre(page);
  const h = await page.getByTestId('qb-header').boundingBox();
  const v = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: 0, y: h.y, width: 960, height: v.y + v.height + 30 - h.y }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
