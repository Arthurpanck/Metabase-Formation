// serialization : une nouvelle instance de Metabase (page d'accueil)
const mb = require('../../mb.js'); const masquer = require('./masquer.js');
const LOC = 'cdn.metabase.com/learn/images/serialization/fresh-metabase.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1402, hauteur: 838 });
  await page.goto(mb.url('/')); await mb.attendre(page, 1500);
  await masquer(page);
  await mb.capturer(page, null, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
