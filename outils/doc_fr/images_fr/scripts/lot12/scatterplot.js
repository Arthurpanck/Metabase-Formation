const { mb, carte, reglages } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/guide-to-charts/scatterplot.png';
(async () => {
  const c = await carte('Commandes selon le prix du produit', 'scatter', { 'source-table': 2, aggregation: [['count']],
    breakout: [['field', 44, { 'source-field': 14 }]] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 820 });
  await reglages(page, c.id);
  const sb = await page.getByTestId('sidebar-left').boundingBox();
  const v = await page.getByTestId('visualization-root').boundingBox();
  await mb.capturer(page, { x: sb.x, y: sb.y, width: v.x + v.width - sb.x, height: v.height - 8 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
