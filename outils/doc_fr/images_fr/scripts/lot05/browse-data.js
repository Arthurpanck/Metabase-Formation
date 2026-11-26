const { mb, masquerAutres } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/browse-data.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 800 });
  await page.goto(mb.url('/browse/databases/1'));
  await mb.attendre(page, 2000);
  await masquerAutres(page);
  await page.waitForTimeout(300);
  const nav = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 0, y: nav.y + nav.height, width: 1100, height: 560 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
