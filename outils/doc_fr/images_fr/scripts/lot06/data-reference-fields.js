const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/data-reference-fields.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1500, hauteur: 960 });
  await page.goto(mb.url('/reference/databases/1/tables/3/fields'));
  await mb.attendre(page);
  await page.getByTestId('sidebar-toggle').click();
  await page.mouse.move(700, 900);
  await mb.attendre(page);
  const bar = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 0, y: bar.height + 10, width: 1500, height: 880 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
