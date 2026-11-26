const { mb, reglages } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/metrics-in-tooltip.png';
(async () => {
  const id = +require('fs').readFileSync(__dirname + '/.barre_id', 'utf8');
  await mb.api('PUT', `/card/${id}`, { visualization_settings: { 'graph.dimensions': ['CATEGORY'], 'graph.metrics': ['count'], 'graph.tooltip_columns': ['["name","avg"]'],
    column_settings: { '["name","avg"]': { number_style: 'currency', currency: 'USD', decimals: 2 } } } });
  const { page, fermer } = await reglages(id, 'Affichage', { largeur: 1300, hauteur: 860, sansEntete: true });
  await page.screenshot({ path: '/tmp/images_fr/lot03_explore.png' });
  const bars = page.locator('[data-testid=query-visualization-root] svg path[fill]');
  const n = await bars.count(); const bs = [];
  for (let i = 0; i < n; i++) { const b = await bars.nth(i).boundingBox(); if (b && b.width > 60 && b.height > 100) bs.push(b); }
  bs.sort((a, b) => a.x - b.x);
  const g = bs[1]; await page.mouse.move(g.x + g.width / 2, g.y + 60); await page.waitForTimeout(800);
  const side = await page.getByTestId('chartsettings-sidebar').boundingBox();
  await mb.capturer(page, { x: side.x, y: side.y, width: 1278, height: 416 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
