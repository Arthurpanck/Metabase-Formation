const { mb } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/native-query-editor.png';
const SQL = `SELECT
  DATE("ORDERS"."CREATED_AT", 'start of month') AS "CREATED_AT",
  COUNT(*) AS "count"
FROM
  "ORDERS"

LEFT JOIN "PRODUCTS" AS "Products" ON "ORDERS"."PRODUCT_ID" = "Products"."ID"
WHERE
  ("Products"."CATEGORY" = 'Gadget')

    OR ("Products"."CATEGORY" = 'Gizmo')
GROUP BY
  DATE("ORDERS"."CREATED_AT", 'start of month')
ORDER BY
  DATE("ORDERS"."CREATED_AT", 'start of month') ASC`;
(async () => {
  const j = { dataset_query: { database: 1, type: 'native', native: { query: SQL, 'template-tags': {} } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(j)).toString('base64')));
  await mb.attendre(page, 1500);
  await page.getByTestId('run-button').first().click();
  await mb.attendre(page, 1500);
  await page.mouse.move(600, 780);
  await page.waitForTimeout(500);
  await mb.attendre(page, 1500);
  const nav = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 0, y: nav.y + nav.height, width: 1300, height: 800 - nav.y - nav.height }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
