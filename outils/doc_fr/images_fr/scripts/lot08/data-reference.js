// tour-of-metabase : référence des données, tables de la Sample Database
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/data-reference.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1509, hauteur: 700 });
  await page.goto(mb.url('/reference/databases/1/tables')); await mb.attendre(page, 1500);
  const nav = page.locator('[data-testid="main-navbar-root"]');
  if (await nav.isVisible().catch(() => false)) { await page.locator('header button').first().click(); await page.waitForTimeout(800); }
  await mb.capturer(page, { x: 0, y: 53, width: 1509, height: 626 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
