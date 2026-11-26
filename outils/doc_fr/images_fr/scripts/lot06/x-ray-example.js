const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/x-ray-example.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1483, hauteur: 900 });
  await page.goto(mb.url('/auto/dashboard/table/3')); await mb.attendre(page, 4000);
  if (await page.getByTestId('main-navbar-root').isVisible().catch(() => false)) await page.getByTestId('sidebar-toggle').click();
  await page.mouse.move(5, 895); await mb.attendre(page, 2000);
  const bar = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 0, y: bar.height, width: 1483, height: 824 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
