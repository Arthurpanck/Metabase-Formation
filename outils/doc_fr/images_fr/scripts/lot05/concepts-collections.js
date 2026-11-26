const { mb, masquerAutres } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/concepts-collections.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1400, hauteur: 1150 });
  await page.goto(mb.url('/collection/2'));
  await mb.attendre(page, 1500);
  await masquerAutres(page);
  await page.waitForTimeout(300);
  const nav = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 0, y: nav.y + nav.height, width: 1400, height: 1098 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
