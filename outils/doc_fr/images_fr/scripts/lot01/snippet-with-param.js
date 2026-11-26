const { mb, P, tag, tagExtrait } = require('./commun.js');
const ids = require('./extraits-ids.json');
const LOC = P + 'snippet-with-param.png';
(async () => {
  const q = 'select * from products {{snippet: par catégorie}}';
  const t = tag('category_filter_from_snippet', { 'display-name': 'Category Filter From Snippet', type: 'dimension', dimension: ['field', 18, null], 'widget-type': 'string/=' });
  const tags = { ...tagExtrait('par catégorie', ids.pc), category_filter_from_snippet: t };
  const card = { dataset_query: { database: 1, type: 'native', native: { query: q, 'template-tags': tags } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1176, hauteur: 520 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(card)).toString('base64'))); await mb.attendre(page, 1200);
  await page.locator('[data-testid="native-query-editor-action-buttons"] .Icon-snippet').first().click(); await page.waitForTimeout(1000);
  const tx = page.getByTestId('sidebar-right').getByText('par catégorie', { exact: true });
  await tx.hover(); await page.waitForTimeout(300);
  await tx.locator('xpath=ancestor::*[.//*[contains(@class,"Icon-chevron")]][1]').locator('[class*="Icon-chevron"]').first().click(); await page.waitForTimeout(800);
  await page.mouse.move(600, 515); await page.waitForTimeout(500);
  const e = await page.getByTestId('native-query-editor-container').boundingBox();
  await mb.capturer(page, { x: 0, y: e.y, width: 1176, height: Math.min(396, 520 - e.y) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
