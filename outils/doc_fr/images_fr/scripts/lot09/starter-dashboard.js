const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/cross-filtering-using-a-chart-to-update-a-dashboard-filter/starter-dashboard.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1514, hauteur: 1300 });
  await page.goto(mb.url('/dashboard/17'));   // tableau de bord « Filtrage croisé » sans filtres (tdb-filtrage.js {filtres:false})
  await mb.attendre(page, 3000);
  const h = await page.getByTestId('dashboard-header').boundingBox();
  await mb.capturer(page, { x: 0, y: h.y, width: 1514, height: 1185 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
