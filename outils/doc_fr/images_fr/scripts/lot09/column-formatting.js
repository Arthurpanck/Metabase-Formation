const mb = require('../../mb.js');
const SC = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
const [carte, col, LOC] = process.argv.slice(2);
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1384, hauteur: 700 });
  await page.goto(mb.url('/question/' + carte));
  await mb.attendre(page, 2500);
  await page.getByTestId('header-cell').filter({ hasText: col }).first().click(); await page.waitForTimeout(800);
  const g = page.locator('[data-position]').filter({ hasText: 'Filtrer par cette colonne' }).locator('[aria-label="gear icon"]').first();
  console.log(await page.evaluate(() => [...document.querySelectorAll('[data-position] [aria-label]')].map(e => e.getAttribute('aria-label')).join(' | ')));
  await g.hover().catch(() => {}); await page.waitForTimeout(800);
  await page.screenshot({ path: SC + 'probe.png' });
  if (LOC) { const t = await page.getByTestId('table-root').first().boundingBox(); await mb.capturer(page, { x: t.x, y: t.y, width: 1384 - t.x, height: 295 }, LOC); console.log(mb.comparer(LOC)); }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
