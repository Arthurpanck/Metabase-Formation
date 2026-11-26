// next-steps : modèle SQL avec filtre de champ {{product_category}} (barre Variables et paramètres)
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/next-steps/sql-template.webp';
(async () => {
  const sql = "SELECT\n  COUNT(*) AS OrderCount,\n  DATE(ORDERS.CREATED_AT, 'start of month') AS Created\nFROM\n  ORDERS\n  JOIN PRODUCTS ON PRODUCTS.ID = ORDERS.PRODUCT_ID\nWHERE\n  {{product_category}}\nGROUP BY\n  DATE(ORDERS.CREATED_AT, 'start of month')";
  const q = { dataset_query: { database: 1, type: 'native', native: { query: sql,
    'template-tags': { product_category: { id: 'c1b2c3d4-0000-4000-8000-000000000008', name: 'product_category', 'display-name': 'Catégorie de produit',
      type: 'dimension', dimension: ['field', 18, null], 'widget-type': 'string/=' } } } },
    display: 'line', visualization_settings: { 'graph.dimensions': ['Created'], 'graph.metrics': ['OrderCount'], 'graph.x_axis.scale': 'timeseries' } };
  const { page, fermer } = await mb.ouvrir({ largeur: 1650, hauteur: 1158 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 1500);
  await page.locator('svg[aria-label="play icon"]').first().click(); await mb.attendre(page, 2500);
  await page.locator('svg[aria-label="variable icon"]').first().click(); await page.waitForTimeout(1000);
  await page.mouse.move(800, 300);
  const top = await page.getByText('Sample Database', { exact: true }).first().boundingBox();
  await mb.capturer(page, { x: 0, y: top.y - 25, width: 1650, height: 1105 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
