const { mb, P, sql, tagExtrait } = require('./commun.js');
const ids = require('./extraits-ids.json');
const LOC = P + 'sql-snippets.png';
(async () => {
  const { page, fermer } = await sql('SELECT\n  *\nFROM\n  {{snippet: Commandes et produits}}', tagExtrait('Commandes et produits', ids.cp), { largeur: 1010, hauteur: 700, executer: false });
  const btn = page.locator('[data-testid="native-query-editor-action-buttons"] .Icon-snippet').first();
  await btn.click(); await page.waitForTimeout(1000);
  const t = page.getByTestId('sidebar-right').getByText('Commandes et produits', { exact: true });
  await t.hover(); await page.waitForTimeout(300);
  const row = t.locator('xpath=ancestor::*[.//*[contains(@class,"Icon-chevron")]][1]');
  await row.locator('[class*="Icon-chevron"]').first().click(); await page.waitForTimeout(800);
  await btn.hover(); await page.waitForTimeout(800);
  const h = await page.getByTestId('qb-header').boundingBox();
  await mb.capturer(page, { x: 0, y: h.y, width: 1010, height: 357 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
