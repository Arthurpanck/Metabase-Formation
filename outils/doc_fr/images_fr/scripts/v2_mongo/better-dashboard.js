const mb = require('../../mb.js'); const ids = require('./ids.json');
const LOC = 'cdn.metabase.com/learn/images/mongodb/better-dashboard.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1175, hauteur: 760 });
  await page.goto(mb.url(`/dashboard/${ids.dash}`)); await mb.attendre(page, 4000);
  // fermer la barre latérale de navigation si elle est ouverte
  const nav = page.getByTestId('main-navbar-root');
  if (await nav.isVisible().catch(() => false)) { await page.getByTestId('sidebar-toggle').click().catch(() => {}); await page.waitForTimeout(800); }
  await mb.attendre(page, 2000);
  const hdr = await page.getByTestId('dashboard-header').boundingBox();
  await mb.capturer(page, { x: 0, y: hdr ? hdr.y : 52, width: 1175, height: 698 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
