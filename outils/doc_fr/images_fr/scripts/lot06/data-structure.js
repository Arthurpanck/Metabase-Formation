const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/data-structure.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 700 });
  await page.goto(mb.url('/data-studio')); await mb.attendre(page, 2000);
  console.log(page.url());
  await page.mouse.move(1435, 695); await page.waitForTimeout(300);
  const nav = await page.getByTestId('data-studio-nav').boundingBox();
  const dm = await page.getByTestId('data-model').boundingBox();
  console.log(nav, dm);
  await mb.capturer(page, { x: nav.x + nav.width, y: 0, width: 1440 - nav.x - nav.width, height: (await page.getByTestId('tree-item').last().boundingBox()).y + 70 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
