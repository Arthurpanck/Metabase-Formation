const { mb } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/table-view.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(mb.url('/question/12'));
  await mb.attendre(page, 2000);
  await page.getByLabel('Basculer vers les données').click();
  await mb.attendre(page, 1500);
  const v = await page.getByTestId('visualization-root').boundingBox();
  await mb.capturer(page, { x: 0, y: v.y - 4, width: 731, height: 800 - v.y + 4 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
