const { mb } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/data-types-overview/data-reference-page.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1464, hauteur: 700 });
  await page.goto(mb.url('/reference/databases/1/tables/4/fields')); await mb.attendre(page, 2000);
  if (await page.getByTestId('main-navbar-root').isVisible()) { await page.getByTestId('sidebar-toggle').click(); await page.waitForTimeout(800); }
  await page.mouse.move(700, 690);
  const ab = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 0, y: ab.y + ab.height, width: 1464, height: 618 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
