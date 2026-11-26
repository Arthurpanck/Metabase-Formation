// metabase-at-scale : table People en carte à épingles, réglages de la carte ouverts
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/scaling-metabase/example-question-with-map.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 1 } }, display: 'map',
    visualization_settings: { 'map.type': 'pin', 'map.latitude_column': 'LATITUDE', 'map.longitude_column': 'LONGITUDE' } };
  const { page, fermer } = await mb.ouvrir({ largeur: 1216, hauteur: 804 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 3000);
  await page.locator('svg[aria-label="gear icon"]').last().click(); await mb.attendre(page, 2500);
  await page.mouse.move(5, 790);
  await mb.capturer(page, { x: 0, y: 53, width: 1216, height: 751 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
