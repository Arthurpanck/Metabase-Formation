const { mb } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/dashboard.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url('/dashboard/1'));
  await mb.attendre(page, 3000);
  const nav = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 176, y: nav.y + nav.height, width: 1088, height: 633 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
