const { mb } = require('./_commun.js');
const LOC = 'docs/latest/data-modeling/semantic-layer/images/find-measures.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1800, hauteur: 900 });
  await page.goto(mb.url('/data-studio/data/database/1/schema/1:PUBLIC/table/6'));
  await mb.attendre(page, 1500);
  await page.getByRole('tab', { name: 'Mesures' }).click();
  await mb.attendre(page, 1500);
  await page.mouse.move(700, 800);
  const i = await page.getByPlaceholder('Rechercher des tables').boundingBox();
  const x0 = Math.max(300, i.x - 40);
  await mb.capturer(page, { x: x0, y: 0, width: 1800 - x0, height: 320 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
