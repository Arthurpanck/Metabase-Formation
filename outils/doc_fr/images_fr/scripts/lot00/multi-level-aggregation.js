// learn sql-cte : agrégation à plusieurs niveaux dans le constructeur de requêtes
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/sql-cte/multi-level-aggregation.png';
(async () => {
  const card = await mb.api('POST', '/card', { name: 'Agrégation multi-niveau', display: 'table', visualization_settings: {},
    dataset_query: { database: 1, type: 'query', query: { 'source-query': {
      'source-table': 2,
      joins: [{ alias: 'Products', 'source-table': 3, condition: ['=', ['field', 14, null], ['field', 8, { 'join-alias': 'Products' }]], fields: 'all' }],
      aggregation: [['count']],
      breakout: [['field', 13, { 'temporal-unit': 'week' }], ['field', 18, { 'join-alias': 'Products' }]] },
      aggregation: [['avg', ['field', 'count', { 'base-type': 'type/Integer' }]]],
      breakout: [['field', 'CATEGORY', { 'base-type': 'type/Text', 'join-alias': 'Products' }]] } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 1280, hauteur: 1100 });
  await page.goto(mb.url(`/question/${card.id}/notebook`));
  await mb.attendre(page);
  const haut = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: haut.x - 30, y: haut.y - 25, width: 1060, height: bas.y + bas.height + 25 - (haut.y - 25) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
