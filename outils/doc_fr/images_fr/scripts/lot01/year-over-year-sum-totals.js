const { mb, P } = require('./commun.js');
const ids = require('./offset-ids.json');
const LOC = P + 'year-over-year-sum-totals.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(mb.url(`/question/${ids.yoy}`)); await mb.attendre(page, 1500);
  await page.mouse.move(5, 790);
  const v = await page.getByTestId('query-visualization-root').boundingBox();
  await page.screenshot({ path: '/tmp/images_fr/l01_dbg.png' });
  await mb.capturer(page, { x: v.x, y: v.y, width: 802, height: 234 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
