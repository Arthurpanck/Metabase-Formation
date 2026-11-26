// collection-permissions : question enregistrée « Commandes par mois », barre latérale Résumer ouverte
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/guide-to-collection-permissions/full-data-access.png';
(async () => {
  let card = (await mb.api('GET', '/collection/6/items?models=card')).data.find(x => x.name === 'Commandes par mois');
  if (!card) card = await mb.api('POST', '/card', { name: 'Commandes par mois', display: 'line', collection_id: 6, visualization_settings: {},
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 1280, hauteur: 926 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 2000);
  await page.getByText('Résumer', { exact: true }).first().click(); await mb.attendre(page, 1000);
  await page.mouse.move(5, 300);
  await mb.capturer(page, { x: 0, y: 53, width: 1280, height: 873 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
