const { mb, P } = require('./commun.js');
const LOC = P + 'info-sidesheet.png';
(async () => {
  const c = await mb.api('POST', '/card', { name: 'Comptes par offre', display: 'bar', collection_id: null, visualization_settings: {},
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 6, aggregation: [['count']], breakout: [['field', 43, null]] } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 1280, hauteur: 686 });
  await page.goto(mb.url(`/question/${c.id}`)); await mb.attendre(page, 1500);
  await page.getByTestId('qb-header-info-button').click(); await mb.attendre(page, 1200);
  await mb.capturer(page, null, LOC);
  console.log(mb.comparer(LOC)); await fermer();
  await mb.api('PUT', `/card/${c.id}`, { archived: true });
})().catch(e => { console.error(e); process.exit(1); });
