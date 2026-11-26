// serialization : radiographie de la table Products
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/serialization/x-ray-of-product-table.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1400, hauteur: 1043, echelle: 1.4 });
  await page.goto(mb.url('/auto/dashboard/table/3')); await mb.attendre(page, 3000);
  await mb.capturer(page, { x: 0, y: 53, width: 1400, height: 990 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
