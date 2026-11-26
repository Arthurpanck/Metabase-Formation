const { mb, LOT, ecommerce } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/interactive-dashboard.png';
(async () => {
  const d = await ecommerce();
  const { page, fermer } = await mb.ouvrir({ largeur: 1128, hauteur: 1300 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 2500);
  const h = await page.getByTestId('dashboard-header').boundingBox();
  await mb.capturer(page, { x: 0, y: h.y, width: 1128, height: 1010 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
