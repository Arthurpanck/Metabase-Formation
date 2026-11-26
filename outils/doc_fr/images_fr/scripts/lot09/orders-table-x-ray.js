const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/orders-table-x-ray.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 810 });
  await page.goto(mb.url('/auto/dashboard/table/2'));
  await mb.attendre(page, 5000);
  await mb.capturer(page, { x: 0, y: 48, width: 1440, height: 762 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
