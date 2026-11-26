const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/notebook-editor.png';
(async () => {
  const card = await mb.api('POST', '/card', { name: 'Commandes par semaine et catégorie', display: 'line', collection_id: 8, visualization_settings: {},
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2,
      filter: ['between', ['field', 13, null], '2027-01-01', '2027-12-31'],
      aggregation: [['count']],
      breakout: [['field', 13, { 'temporal-unit': 'week' }], ['field', 18, { 'source-field': 14 }]] } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 1130, hauteur: 1000 });
  await page.goto(mb.url(`/question/${card.id}/notebook`));
  await mb.attendre(page);
  const haut = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: haut.x - 28, y: haut.y - 25, width: 1130 - (haut.x - 28), height: bas.y + bas.height + 25 - (haut.y - 25) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
