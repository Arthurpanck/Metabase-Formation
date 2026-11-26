const { mb, carte, collection, LOT } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/pie-sunburst-demo.png';
(async () => {
  const cid = await collection();
  const pie = await carte('Camembert', 'pie', `SELECT p.CATEGORY, AVG(o.TOTAL) AS TOTAL FROM ORDERS o JOIN PRODUCTS p ON o.PRODUCT_ID = p.ID GROUP BY 1 ORDER BY 2 DESC`,
    { 'pie.dimension': ['CATEGORY'], 'pie.metric': 'TOTAL', column_settings: { '["name","TOTAL"]': { number_style: 'currency', currency: 'USD' } } }, 'native');
  const sb = await carte('Graphique en anneaux hiérarchiques', 'pie', `SELECT CASE MOD(u.ID, 3) WHEN 0 THEN 'EMEA' WHEN 1 THEN 'APAC' ELSE 'LATAM' END AS REGION, p.CATEGORY, u.SOURCE, AVG(o.TOTAL) AS TOTAL
FROM ORDERS o JOIN PRODUCTS p ON o.PRODUCT_ID = p.ID JOIN PEOPLE u ON o.USER_ID = u.ID WHERE u.SOURCE IN ('Affiliate','Organic','Search') GROUP BY 1, 2, 3`,
    { 'pie.dimension': ['REGION', 'CATEGORY', 'SOURCE'], 'pie.metric': 'TOTAL', 'pie.show_labels': true, column_settings: { '["name","TOTAL"]': { number_style: 'currency', currency: 'USD' } } }, 'native');
  const d = await mb.api('POST', '/dashboard', { name: 'Camemberts et anneaux hiérarchiques', collection_id: cid });
  await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: [
    { id: -1, card_id: pie.id, row: 0, col: 0, size_x: 12, size_y: 13, parameter_mappings: [], visualization_settings: {} },
    { id: -2, card_id: sb.id, row: 0, col: 12, size_x: 12, size_y: 13, parameter_mappings: [], visualization_settings: {} }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1800, hauteur: 1100 });
  await page.goto(mb.url(`/dashboard/${d.id}`)); await mb.attendre(page, 1500);
  const cards = page.getByTestId('dashcard');
  const a = await cards.nth(0).boundingBox(), b = await cards.nth(1).boundingBox();
  await mb.capturer(page, { x: a.x - 2, y: a.y - 2, width: b.x + b.width - a.x + 4, height: a.height + 4 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
