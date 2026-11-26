const { mb, carte, reglages } = require('./commun.js');
const [LOC, type] = process.argv[2] === '100'
  ? ['cdn.metabase.com/learn/images/guide-to-charts/stacked-100-percent.png', 'normalized']
  : ['cdn.metabase.com/learn/images/guide-to-charts/stacked-bar-chart.png', 'stacked'];
(async () => {
  const c = await carte('Commandes par année et par catégorie', 'bar', { 'source-table': 2, aggregation: [['count']],
    breakout: [['field', 13, { 'temporal-unit': 'year' }], ['field', 18, { 'source-field': 14 }]] }, { 'stackable.stack_type': type });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await reglages(page, c.id);
  await page.getByRole('tab', { name: 'Affichage' }).click(); await mb.attendre(page, 800);
  const sb = await page.getByTestId('sidebar-left').boundingBox();
  const v = await page.getByTestId('visualization-root').boundingBox();
  await mb.capturer(page, { x: sb.x, y: sb.y, width: v.x + v.width - sb.x, height: v.height - 8 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
