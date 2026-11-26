const { mb, masquerAutres } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/collection.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900 });
  await page.goto(mb.url('/collection/2'));
  await mb.attendre(page, 2000);
  await masquerAutres(page);
  await page.waitForTimeout(300);
  await mb.capturer(page, { x: 0, y: 0, width: 1130, height: 728 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
