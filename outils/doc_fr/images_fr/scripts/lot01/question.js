const { mb, P, carte } = require('./commun.js');
const LOC = P + 'question.png';
(async () => {
  const c = await carte('Commandes par mois', { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, 'line');
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 1000, echelle: 1 });
  await page.goto(mb.url(`/question/${c.id}`)); await mb.attendre(page, 1500);
  const v = await page.getByTestId('query-visualization-root').boundingBox();
  await mb.capturer(page, { x: v.x + (v.width - 1241) / 2, y: v.y, width: 1241, height: Math.min(741, v.height) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
