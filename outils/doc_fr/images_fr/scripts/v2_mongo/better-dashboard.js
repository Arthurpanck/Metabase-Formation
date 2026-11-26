const mb = require('../../mb.js'); const ids = require('./ids.json');
const LOC = 'cdn.metabase.com/learn/images/mongodb/better-dashboard.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1240, hauteur: 1000 });
  await page.goto(mb.url(`/dashboard/${ids.dash}`)); await mb.attendre(page, 5000);
  const nav = page.getByTestId('main-navbar-root');
  if (await nav.isVisible().catch(() => false)) { await page.getByTestId('sidebar-toggle').click().catch(() => {}); await page.waitForTimeout(800); }
  await mb.attendre(page, 2000);
  const hdr = await page.getByTestId('dashboard-header').boundingBox();
  const b = await page.evaluate(() => { const c = [...document.querySelectorAll('[data-testid="dashcard"]')].map(e => e.getBoundingClientRect());
    return { l: Math.min(...c.map(r => r.left)), r: Math.max(...c.map(r => r.right)), b: Math.max(...c.map(r => r.bottom)) }; });
  const x = Math.max(0, b.l - 24), w = Math.min(1240 - x, b.r - b.l + 48);
  await mb.capturer(page, { x, y: hdr.y, width: w, height: b.b + 16 - hdr.y }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
