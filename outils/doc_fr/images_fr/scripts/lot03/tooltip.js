const { mb, carte } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/tooltip.png';
(async () => {
  const card = await carte('Commandes par mois', 'line', { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] },
    { 'graph.dimensions': ['CREATED_AT'], 'graph.metrics': ['count'] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 1000 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 1500);
  const viz = await page.getByTestId('query-visualization-root').boundingBox();
  // point de mai 2027 environ (au milieu de la courbe) : on balaie pour trouver une hausse
  await page.mouse.move(703, 238); await page.waitForTimeout(900);
  const tip = await page.locator('[data-testid=echarts-tooltip], .echarts-tooltip, [role=tooltip]').filter({ visible: true }).first().boundingBox().catch(() => null);
  console.log(tip);
  await page.screenshot({ path: '/tmp/images_fr/lot03_explore.png' });
  await mb.capturer(page, { x: 26, y: 123, width: 960, height: 301 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
