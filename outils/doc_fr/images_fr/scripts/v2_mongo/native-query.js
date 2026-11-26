const mb = require('../../mb.js'); const ids = require('./ids.json'); const { sansBarre } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/mongodb/native-query.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1501, hauteur: 860 });
  await page.goto(mb.url(`/question/${ids.duree}`)); await mb.attendre(page, 5000); await sansBarre(page);
  await page.getByText(/Ouvrir l.éditeur/i).first().click(); await mb.attendre(page, 2500);
  const x = page.locator('svg.Icon-close').locator('visible=true'); console.log('fermer', await x.count()); if (await x.count()) { await x.last().click(); await mb.attendre(page, 1500); } await page.mouse.move(1000, 850); await page.waitForTimeout(800);
  if (process.argv[2] === 'voir') { await page.screenshot({ path: mb.TMP + '/nq.png' }); await fermer(); return; }
  const hb = await page.getByTestId('qb-header').boundingBox();
  await mb.capturer(page, { x: 0, y: hb.y, width: 1501, height: (await page.getByTestId('view-footer').boundingBox()).y - hb.y }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
