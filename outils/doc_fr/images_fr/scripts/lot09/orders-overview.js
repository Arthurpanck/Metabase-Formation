const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/custom-destinations-choose-what-happens-when-people-click-on-charts-in-your-dashboard/orders-overview.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1494, hauteur: 650 });
  await page.goto(mb.url('/dashboard/36'));   // Orders Overview (tdb-destinations.js)
  await mb.attendre(page, 3000);
  const h = await page.getByTestId('dashboard-header').boundingBox();
  await mb.capturer(page, { x: 0, y: h.y, width: 1494, height: 470 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
