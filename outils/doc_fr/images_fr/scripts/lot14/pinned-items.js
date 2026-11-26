const mb = require('../../mb.js'); const E = require('./etat.json'); const fs = require('fs');
const LOC = 'docs/latest/permissions/images/pinned-items.png';
(async () => {
  const c = E.us;
  if (!E.cardMois) {
    E.cardMois = (await mb.api('POST', '/card', { name: 'Commandes par mois et catégorie', collection_id: c, collection_position: 1, display: 'line', visualization_settings: {},
      dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }], ['field', 18, { 'source-field': 14 }]] } } })).id;
    E.dashActifs = (await mb.api('POST', '/dashboard', { name: 'Utilisateurs actifs aux États-Unis', collection_id: c })).id;
    fs.writeFileSync(__dirname + '/etat.json', JSON.stringify(E, null, 1));
  }
  await mb.api('PUT', `/card/${E.cardEtat}`, { collection_position: 2 });
  await mb.api('PUT', `/dashboard/${E.dashUS}`, { collection_position: 3 });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900 });
  await page.goto(mb.url(`/collection/${c}`)); await mb.attendre(page, 3000);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/l14/pi.png' });
  await mb.capturer(page, { x: 0, y: 61, width: 1300, height: 760 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
