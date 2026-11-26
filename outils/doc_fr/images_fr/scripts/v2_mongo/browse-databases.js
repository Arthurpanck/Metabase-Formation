const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/mongodb/browse-databases.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1207, hauteur: 900 });
  await page.goto(mb.url('/browse/databases/3')); await mb.attendre(page, 4000);
  await mb.capturer(page, { x: 0, y: 0, width: 1207, height: 515 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
