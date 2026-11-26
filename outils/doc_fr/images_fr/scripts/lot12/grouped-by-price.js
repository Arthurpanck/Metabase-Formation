const { mb } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/dimensions-and-measures/grouped-by-price.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 3, aggregation: [['count']], breakout: [['field', 44, { binning: { strategy: 'default' } }]] } },
    display: 'bar', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1500, hauteur: 700 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 2000);
  await page.getByRole('button', { name: 'Résumer' }).first().click(); await mb.attendre(page, 1000);
  await page.mouse.move(5, 690);
  const ab = await page.getByTestId('qb-header').boundingBox();
  const y0 = ab.y + ab.height;
  await mb.capturer(page, { x: 0, y: y0, width: 1500, height: (await page.getByTestId('view-footer').boundingBox()).y - y0 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
