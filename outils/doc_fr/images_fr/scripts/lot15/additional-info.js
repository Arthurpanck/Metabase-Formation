// full-app-ui-components : informations supplémentaires (fil d'Ariane, source des données, « Modifié il y a… »)
const mb = require('../../mb.js');
const LOC = 'docs/latest/embedding/images/additional-info.png';
(async () => {
  const card = await mb.api('POST', '/card', { name: 'Orders, Nombre, Groupé par Created At: Mois', display: 'line', collection_id: null, visualization_settings: {},
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } } });
  require('fs').writeFileSync(__dirname + '/ids_info.json', JSON.stringify({ card: card.id }));
  const { page, fermer } = await mb.ouvrir({ largeur: 1500, hauteur: 700 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/ai.png' });
  const h = await page.getByTestId('qb-header').boundingBox();
  await mb.capturer(page, { x: 0, y: 0, width: 760, height: h.y + h.height + 6 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
  await mb.api('PUT', `/card/${card.id}`, { archived: true });
})().catch(e => { console.error(e); process.exit(1); });
