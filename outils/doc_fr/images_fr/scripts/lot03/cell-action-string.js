const { mb, carte, tableau } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/cell-action-string.png';
(async () => {
  const card = await carte('Produits', 'table', { 'source-table': 3, fields: [8, 17, 18, 34, 44, 16, 63].map(i => ['field', i, null]) },
    { column_settings: { '["name","CREATED_AT"]': { date_style: 'dddd, MMMM D, YYYY' } } });
  const p9 = await mb.api('GET', '/table/3/query_metadata');
  const r = await mb.api('POST', '/dataset', { database: 1, type: 'query', query: { 'source-table': 3, filter: ['=', ['field', 8, null], 9], fields: [['field', 17, null]] } });
  const titre = r.data.rows[0][0];
  const { page, fermer, haut } = await tableau(card.id, { largeur: 1140, hauteur: 900 });
  const cell = page.getByTestId('table-body').getByText(titre, { exact: true });
  const cb = await cell.boundingBox();
  await cell.click(); await page.waitForTimeout(800);
  await mb.capturer(page, { x: haut.x, y: cb.y - 46, width: 1017, height: 318 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
