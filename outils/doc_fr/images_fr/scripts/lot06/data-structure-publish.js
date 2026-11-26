const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/data-structure-publish.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1600, hauteur: 600 });
  await page.goto(mb.url('/data-studio')); await mb.attendre(page, 2000);
  await page.getByTestId('tree-item').filter({ hasText: 'Orders' }).first().getByText('Orders').click(); await mb.attendre(page, 1500);
  await page.mouse.move(1595, 595); await page.waitForTimeout(300);
  const nav = await page.getByTestId('data-studio-nav').boundingBox();
  await page.screenshot({ path: '/tmp/images_fr/lot06_dsp.png' });
  await mb.capturer(page, { x: nav.x + nav.width, y: 0, width: 1600 - nav.x - nav.width, height: 526 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
