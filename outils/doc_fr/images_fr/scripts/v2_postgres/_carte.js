// usage: node _carte.js pin|grid|exemple
const mb = require('../../mb.js');
const mode = process.argv[2];
const LOC = { pin: 'cdn.metabase.com/learn/images/guide-to-charts/pin-map.png', grid: 'cdn.metabase.com/learn/images/guide-to-charts/grid-map.png', exemple: 'cdn.metabase.com/learn/images/scaling-metabase/example-question-with-map.png' }[mode];
(async () => {
  const q = mode === 'grid'
    ? { 'source-table': 1, aggregation: [['count']], breakout: [['field', 52, { binning: { strategy: 'bin-width', 'bin-width': 1 } }], ['field', 58, { binning: { strategy: 'bin-width', 'bin-width': 1 } }]] }
    : { 'source-table': 1 };
  const vs = mode === 'grid' ? { 'map.type': 'grid' } : { 'map.type': 'pin', 'map.pin_type': 'tiles', 'map.latitude_column': 'LATITUDE', 'map.longitude_column': 'LONGITUDE' };
  const h = Buffer.from(JSON.stringify({ dataset_query: { database: 1, type: 'query', query: q }, display: 'map', visualization_settings: vs })).toString('base64');
  const L = mode === 'exemple' ? 1216 : 1300, H = mode === 'exemple' ? 800 : 760;
  const { page, fermer } = await mb.ouvrir({ largeur: L, hauteur: H });
  await page.goto(mb.url('/question#' + h)); await mb.attendre(page, 3000);
  await page.getByTestId('viz-settings-button').click(); await mb.attendre(page, 3000);
  await page.waitForTimeout(3000);
  await page.screenshot({ path: '/tmp/images_fr/v2p_map_' + mode + '.png' });
  if (mode === 'exemple') await mb.capturer(page, { x: 0, y: 49, width: L, height: 751 }, LOC);
  else {
    const top = await page.locator('main').boundingBox().catch(() => null);
    const sb = await page.getByText('Type de carte').first().boundingBox();
    const clip = { x: 0, y: sb.y - 30, width: L, height: 0 }; clip.height = Math.min(clip.y + 609, H - 60) - clip.y;
    await mb.capturer(page, clip, LOC);
  }
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
