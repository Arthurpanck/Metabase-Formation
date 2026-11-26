// next-steps : parcourir la Sample Database, survol de l'icône radiographie de la table Orders
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/next-steps/x-ray.webp';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 600 });
  await page.goto(mb.url('/browse/databases/1')); await mb.attendre(page, 2000);
  const nav = page.locator('[data-testid="main-navbar-root"]');
  if (await nav.isVisible().catch(() => false)) { await page.locator('header button').first().click(); await page.waitForTimeout(800); }
  const carte = page.getByText('Orders', { exact: true }).first();
  await carte.hover(); await page.waitForTimeout(500);
  const ic = page.locator('svg[aria-label="bolt icon"], svg[aria-label="bolt_filled icon"]').filter({ visible: true }).first();
  console.log('icones', await ic.count());
  await ic.hover(); await page.waitForTimeout(800);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/xr.png' });
  const crumb = await page.getByText('Sample Database', { exact: true }).first().boundingBox();
  await mb.capturer(page, { x: 125, y: crumb.y - 16, width: 1048, height: 343 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
