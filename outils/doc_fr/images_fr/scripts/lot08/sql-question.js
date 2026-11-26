// column-permissions : question SQL avec variable {{user_id}}, barre latérale Variables et paramètres ouverte
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/column-permissions/sql-question.webp';
(async () => {
  const sql = 'SELECT DISTINCT PRODUCTS.TITLE,\n                PRODUCTS.CATEGORY,\n                PRODUCTS.PRICE\nFROM PRODUCTS\n     LEFT JOIN ORDERS ON ORDERS.PRODUCT_ID=PRODUCTS.ID\n[[WHERE ORDERS.USER_ID IN ({{user_id}})]]';
  const q = { dataset_query: { database: 1, type: 'native', native: { query: sql,
    'template-tags': { user_id: { id: 'b1b2c3d4-0000-4000-8000-000000000008', name: 'user_id', 'display-name': 'ID utilisateur', type: 'text' } } } },
    display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1358, hauteur: 767 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 1500);
  await page.locator('svg[aria-label="play icon"]').first().click(); await mb.attendre(page, 2000);
  await page.locator('svg[aria-label="variable icon"]').first().click(); await page.waitForTimeout(1000);
  await page.mouse.move(700, 400);
  const top = await page.getByText('Sample Database', { exact: true }).first().boundingBox();
  await mb.capturer(page, { x: 0, y: top.y - 18, width: 1358, height: 714 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
