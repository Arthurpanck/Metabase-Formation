const { mb, carte, reglages } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/count-and-average.png';
(async () => {
  const card = await carte('Nombre et moyenne du sous-total par catégorie', 'bar', { 'source-table': 2, aggregation: [['count'], ['avg', ['field', 10, null]]],
    breakout: [['field', 18, { 'source-field': 14 }]] }, { 'graph.dimensions': ['CATEGORY'], 'graph.metrics': ['count', 'avg'], column_settings: { '["name","avg"]': { number_style: 'currency', currency: 'USD', decimals: 2 } } });
  require('fs').writeFileSync(__dirname + '/.barre_id', String(card.id));
  const { page, fermer } = await reglages(card.id, null, { largeur: 1300, hauteur: 860, sansEntete: true });
  const side = await page.getByTestId('chartsettings-sidebar').boundingBox();
  await mb.capturer(page, { x: side.x, y: side.y, width: 1279, height: 798 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
