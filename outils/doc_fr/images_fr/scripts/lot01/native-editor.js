const { mb, P } = require('./commun.js');
const LOC = P + 'native-editor.png';
const SQL = `SELECT
  DATE("ORDERS"."CREATED_AT", 'start of month') AS "CREATED_AT",
  COUNT(*) AS "count"
FROM
  "ORDERS"
  LEFT JOIN "PRODUCTS" AS "PRODUCTS__via__PRODUCT_ID" ON "ORDERS"."PRODUCT_ID" = "PRODUCTS__via__PRODUCT_ID"."ID"
WHERE
  "PRODUCTS__via__PRODUCT_ID"."RATING" > 4
GROUP BY
  DATE("ORDERS"."CREATED_AT", 'start of month')
ORDER BY
  DATE("ORDERS"."CREATED_AT", 'start of month') ASC`;
(async () => {
  // obtenir le SQL réel de la base de l'instance
  const r = await mb.api('POST', '/dataset/native', { database: 1, type: 'query', query: { 'source-table': 2,
    filter: ['>', ['field', 16, { 'source-field': 14 }], 4], aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } });
  const sql = SQL;
  const card = { dataset_query: { database: 1, type: 'native', native: { query: sql, 'template-tags': {} } }, display: 'line', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1260, hauteur: 900, echelle: 1 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(card)).toString('base64'))); await mb.attendre(page, 1500);
  await page.keyboard.press('Control+Enter').catch(() => {});
  await page.getByTestId('native-query-editor-container').click().catch(()=>{});
  await page.getByTestId('run-button').filter({ visible: true }).first().click().catch(e => console.log('pas de bouton', e.message)); await mb.attendre(page, 2500);
  await page.mouse.move(5, 895);
  const e = await page.getByTestId('native-query-editor-container').boundingBox().catch(() => null);
  const y0 = e ? e.y : 60;
  await mb.capturer(page, { x: 5, y: y0, width: 1250, height: Math.min(807, 900 - y0) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
