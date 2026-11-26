const mb = require('../../mb.js'); const E = require('./etat.json'); const fs = require('fs');
const LOC = 'docs/latest/configuring-metabase/images/table-view.png';
(async () => {
  if (!E.cardWebhook) {
    E.cardWebhook = (await mb.api('POST', '/card', { name: 'Commandes par mois', collection_id: E.racine, display: 'line', visualization_settings: {},
      dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]],
        filter: ['between', ['field', 13, { 'temporal-unit': 'month' }], '2026-09-01', '2027-08-31'] } } })).id;
    fs.writeFileSync(__dirname + '/etat.json', JSON.stringify(E, null, 1));
  }
  const c = await mb.api('GET', `/card/${E.cardWebhook}`);
  const q = { dataset_query: c.dataset_query, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 900 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 2500);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/l14/tv.png' });
  await page.locator('.Icon-table2, .Icon-table').filter({ visible: true }).last().click(); await mb.attendre(page, 1000);
  const h = await page.getByTestId('header-cell').first().boundingBox();
  await mb.capturer(page, { x: h.x - 20, y: h.y - 3, width: 763, height: 492 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
