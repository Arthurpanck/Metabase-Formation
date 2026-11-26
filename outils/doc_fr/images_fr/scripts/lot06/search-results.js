const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/search-results.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 900 });
  await page.goto(mb.url('/search?q=accounts'));
  await mb.attendre(page, 2000);
  if (await page.getByTestId('main-navbar-root').isVisible()) await page.getByTestId('sidebar-toggle').click();
  await page.mouse.move(5, 895); await mb.attendre(page);
  await page.screenshot({ path: '/tmp/images_fr/lot06_sr.png' });
  const bar = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 0, y: bar.height + 5, width: 1100, height: 590 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
