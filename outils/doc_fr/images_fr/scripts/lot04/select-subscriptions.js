const { mb, LOT, siteWeb } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/select-subscriptions.png';
(async () => {
  const { d, tab3 } = await siteWeb();
  const { page, fermer } = await mb.ouvrir({ largeur: 1000, hauteur: 800 });
  await page.goto(mb.url(`/dashboard/${d.id}?tab=${tab3}`));
  await mb.attendre(page, 1500);
  await page.getByTestId('dashboard-subscriptions-button').hover();
  await page.waitForTimeout(800);
  const h = await page.getByTestId('dashboard-header').boundingBox();
  await mb.capturer(page, { x: 10, y: h.y - 30, width: 980, height: 340 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
