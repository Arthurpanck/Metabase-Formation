const { mb, P, tag } = require('./commun.js');
const LOC = P + 'SQL-filter-widget.png';
(async () => {
  const q = 'SELECT\n  sum(orders.subtotal),\n  orders.created_at\nFROM\n  orders\n  INNER JOIN products ON orders.product_id = products.id\nWHERE\n  products.category = {{category}}\nGROUP BY\n  orders.created_at;';
  const t = tag('category', { 'display-name': 'Catégorie' });
  const card = { dataset_query: { database: 1, type: 'native', native: { query: q, 'template-tags': { category: t } } }, display: 'table', visualization_settings: {},
    parameters: [{ id: t.id, type: 'category', target: ['variable', ['template-tag', 'category']], name: 'Catégorie', slug: 'category' }] };
  const { page, fermer } = await mb.ouvrir({ largeur: 805, hauteur: 700 });
  await page.goto(mb.url('/question?category=Widget#' + Buffer.from(JSON.stringify(card)).toString('base64'))); await mb.attendre(page, 1200);
  await page.getByTestId('run-button').filter({ visible: true }).first().click().catch(() => {}); await mb.attendre(page, 1500);
  await page.mouse.move(5, 695);
  const e = await page.getByTestId('native-query-editor-container').boundingBox();
  await mb.capturer(page, { x: e.x, y: e.y, width: 800, height: 457 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
