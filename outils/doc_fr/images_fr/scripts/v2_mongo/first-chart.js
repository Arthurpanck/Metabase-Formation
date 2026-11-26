const mb = require('../../mb.js'); const { Q, hash, sansBarre } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/mongodb/first-chart.webp';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1013, hauteur: 650 });
  await page.goto(mb.url('/question#' + hash(Q()))); await mb.attendre(page, 5000); await sansBarre(page);
  await mb.attendre(page, 1500);
  if (process.argv[2] === 'voir') { await page.screenshot({ path: mb.TMP + '/fc.png' }); await fermer(); return; }
  const hb = await page.getByTestId('qb-header').boundingBox();
  const fb = await page.getByTestId('view-footer').boundingBox().catch(() => null);
  await mb.capturer(page, { x: 0, y: hb.y, width: 1013, height: (fb ? fb.y : 650) - hb.y }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
