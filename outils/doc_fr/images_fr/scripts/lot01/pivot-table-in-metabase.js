const { mb, P, carte } = require('./commun.js');
const LOC = P + 'pivot-table-in-metabase.png';
(async () => {
  const c = await carte('Commandes croisées par mois et catégorie', { 'source-table': 2, aggregation: [['sum', ['field', 5, null]], ['count']],
    breakout: [['field', 13, { 'temporal-unit': 'month' }], ['field', 18, { 'source-field': 14 }]] }, 'pivot',
    { 'pivot_table.column_split': { rows: ['CREATED_AT'], columns: ['CATEGORY'], values: ['sum', 'count'] } });
  const { page, fermer } = await mb.ouvrir({ largeur: 1600, hauteur: 1250 });
  await page.goto(mb.url(`/question/${c.id}`)); await mb.attendre(page, 1500);
  await page.getByRole('button', { name: 'Visualisation' }).click(); await mb.attendre(page, 1000);
  const sb = await page.getByTestId('chart-type-sidebar').boundingBox();
  await mb.capturer(page, { x: sb.x, y: sb.y, width: 1550, height: 978 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
