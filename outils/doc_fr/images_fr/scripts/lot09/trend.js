const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/dashboard-best-practices/trend.png';
(async () => {
  const card = await mb.api('POST', '/card', { name: 'Commandes par mois (tendance)', display: 'smartscalar', collection_id: 8, visualization_settings: {},
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']],
      filter: ['between', ['field', 13, null], '2028-01-01', '2028-06-30'], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 1293, hauteur: 760 });
  await page.goto(mb.url(`/question/${card.id}`));
  await mb.attendre(page, 2000);
  await page.getByRole('button', { name: 'Visualisation' }).click();
  await mb.attendre(page, 800);
  const top = (await page.getByTestId('chart-type-sidebar').boundingBox()).y;
  await mb.capturer(page, { x: 0, y: top, width: 1293, height: 580 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
