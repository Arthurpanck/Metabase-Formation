// sql-case : case-expression — SQL CASE, graphique en barres, barre latérale des réglages (Données) ouverte
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/sql-case/case-expression.png';
const enc = o => Buffer.from(JSON.stringify(o)).toString('base64');
const sql = `-- Nous voulons renvoyer deux colonnes et trier les résultats par products.category
SELECT products.category,
       COUNT(*)
FROM   orders
       LEFT JOIN products
              ON orders.product_id = products.id
GROUP  BY products.category
-- L'instruction CASE attribue une nouvelle valeur pour trier
ORDER  BY CASE
            WHEN products.category = 'Widget' THEN 1
            WHEN products.category = 'Gizmo' THEN 2
            WHEN products.category = 'Gadget' THEN 3
            WHEN products.category = 'Doohickey' THEN 4
          END`;
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1232, hauteur: 820 });
  await page.goto(mb.url('/question#' + enc({ dataset_query: { database: 1, type: 'native', native: { query: sql, 'template-tags': {} } }, display: 'bar', visualization_settings: { 'graph.dimensions': ['CATEGORY'], 'graph.metrics': ['COUNT(*)'] } })));
  await mb.attendre(page, 1500);
  await page.locator('.cm-content').first().click(); await page.keyboard.press('Control+Enter'); await mb.attendre(page, 2000);
  await page.getByLabel('gear icon').or(page.getByTestId('viz-settings-button')).first().click(); await page.waitForTimeout(1000);
  await page.mouse.move(2, 815); await page.waitForTimeout(300);
  if (process.argv[2] === 'x') { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  await mb.capturer(page, { x: 0, y: 120, width: 1232, height: 693 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
