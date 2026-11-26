const { mb, carte, reglages } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/guide-to-charts/line-chart-time-series.png';
(async () => {
  const c = await carte('Commandes par mois', 'line', { 'source-table': 2, aggregation: [['count']],
    breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, { 'graph.show_trendline': true });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 760 });
  await reglages(page, c.id);
  await page.getByRole('tab', { name: 'Affichage' }).click().catch(async () => page.getByText('Affichage', { exact: true }).click());
  await mb.attendre(page, 800);
  const sb = await page.getByTestId('sidebar-left').boundingBox();
  const v = await page.getByTestId('visualization-root').boundingBox();
  await mb.capturer(page, { x: sb.x, y: sb.y, width: v.x + v.width - sb.x, height: v.height - 8 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
