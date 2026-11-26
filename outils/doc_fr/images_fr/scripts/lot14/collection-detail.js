const mb = require('../../mb.js'); const E = require('./etat.json'); const fs = require('fs');
const LOC = 'docs/latest/permissions/images/collection-detail.png';
const q = (agg, brk, extra = {}) => ({ database: 1, type: 'query', query: { 'source-table': 2, aggregation: [agg], breakout: brk, ...extra } });
(async () => {
  const c = E.us;
  if (!E.dashUS) {
    E.dashUS = (await mb.api('POST', '/dashboard', { name: 'Opérations aux États-Unis', description: 'Vue d’ensemble de nos opérations aux États-Unis', collection_id: c, collection_position: 1 })).id;
    E.cardTotal = (await mb.api('POST', '/card', { name: 'Total moyen des commandes par État', collection_id: c, display: 'bar', visualization_settings: {},
      dataset_query: q(['avg', ['field', 5, null]], [['field', 1, { 'source-field': 11 }]]) })).id;
    E.cardEtat = (await mb.api('POST', '/card', { name: 'Commandes par État', collection_id: c, display: 'map', visualization_settings: { 'map.type': 'region', 'map.region': 'us_states' },
      dataset_query: q(['count'], [['field', 1, { 'source-field': 11 }]]) })).id;
    fs.writeFileSync(__dirname + '/etat.json', JSON.stringify(E, null, 1));
  }
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 760 });
  await page.goto(mb.url(`/collection/${c}`)); await mb.attendre(page, 1500);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/l14/cd.png' });
  await mb.capturer(page, { x: 0, y: 61, width: 1300, height: 598 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
