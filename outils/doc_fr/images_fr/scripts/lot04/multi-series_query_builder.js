const { mb, LOT, carte } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/multi-series_query_builder.png';
(async () => {
  const c = await carte('Commandes par catégorie de produit', { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }], ['field', 18, { 'source-field': 14 }]] }, 'line');
  const { page, fermer } = await mb.ouvrir({ largeur: 1500, hauteur: 900 });
  await page.goto(mb.url(`/question/${c.id}`));
  await mb.attendre(page, 1500);
  const v = page.getByTestId('query-visualization-root');
  const b = await v.boundingBox();
  await mb.capturer(page, { x: b.x + 10, y: b.y + 10, width: Math.min(b.width - 50, 1436), height: Math.min(b.height - 20, 656) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
