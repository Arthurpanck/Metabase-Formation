const { mb, P } = require('./commun.js');
const LOC = P + 'data-picker.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1400, hauteur: 800 });
  await page.goto(mb.url('/question/notebook')); await mb.attendre(page, 1200);
  await mb.capturer(page, { x: 8, y: 58, width: 680, height: 370 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
