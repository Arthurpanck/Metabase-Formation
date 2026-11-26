const { mb, carte, reglages } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/guide-to-charts/progress.png';
(async () => {
  const c = await carte('Panier moyen', 'progress', { 'source-table': 2, aggregation: [['avg', ['field', 5, null]]] },
    { 'progress.goal': 100, 'progress.color': '#84BB4C' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1000, hauteur: 600 });
  await reglages(page, c.id);
  const sb = await page.getByTestId('sidebar-left').boundingBox();
  const v = await page.getByTestId('visualization-root').boundingBox();
  await mb.capturer(page, { x: sb.x, y: sb.y, width: v.x + v.width - sb.x, height: v.height - 8 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
