const { mb } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/sql-introduction/sql-editor.webp';
const SQL = `SELECT
  date(orders.created_at, 'start of month') AS "Date de commande",
  COUNT(*) AS "Nombre"
FROM
  orders
  LEFT JOIN products ON orders.product_id = products.id
WHERE
  LOWER(products.title) LIKE LOWER('%' || {{titre}} || '%')
GROUP BY
  date(orders.created_at, 'start of month')
ORDER BY
  date(orders.created_at, 'start of month') ASC`;
(async () => {
  const q = { dataset_query: { database: 1, type: 'native', native: { query: SQL, 'template-tags': {
    titre: { id: 't1', name: 'titre', 'display-name': 'Titre', type: 'text', default: 'Computer' } } } },
    display: 'line', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1280, hauteur: 790 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 1500);
  await page.getByTestId('run-button').first().click().catch(() => {}); await mb.attendre(page, 2000);
  await page.getByTestId('viz-type-button').click(); await mb.attendre(page, 1000);
  const ab = await page.getByTestId('app-bar').boundingBox();
  await page.getByRole('button', { name: /Autres graphiques/i }).click().catch(() => {}); await page.waitForTimeout(600);
  await mb.capturer(page, { x: 0, y: ab.y + ab.height, width: 1280, height: 790 - ab.y - ab.height }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
