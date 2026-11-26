const { mb, LOT, editionEvenements } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/click-behavior-icon.png';
(async () => {
  const { page, fermer } = await editionEvenements({ x: 11, y: 6 });
  const dc = page.getByTestId('dashcard').first();
  await dc.hover();
  await page.waitForTimeout(500);

  const ic = page.getByLabel('Comportement au clic').first();
  await ic.hover();
  await page.waitForTimeout(700);
  const b = await dc.boundingBox();
  await mb.capturer(page, { x: b.x - 26, y: b.y - 68, width: 1038, height: 438 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
