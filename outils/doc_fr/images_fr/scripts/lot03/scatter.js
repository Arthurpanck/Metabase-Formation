const { mb, carte } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/scatter.png';
(async () => {
  const card = await carte('Nombre et moyenne du total par produit', 'scatter', { 'source-table': 2,
    aggregation: [['count'], ['avg', ['field', 5, null]], ['avg', ['field', 3, null]]],
    breakout: [['field', 14, null], ['field', 18, { 'source-field': 14 }]] },
    { 'graph.dimensions': ['count', 'CATEGORY'], 'graph.metrics': ['avg'], 'scatter.bubble': 'avg_2',
      column_settings: { '["name","avg"]': { number_style: 'currency', currency: 'USD', decimals: 2 } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: 820 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 1500);
  await mb.capturer(page, page.getByTestId('query-visualization-root'), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
