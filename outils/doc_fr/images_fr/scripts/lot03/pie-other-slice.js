const { mb, carte, LOT } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/pie-other-slice.png';
(async () => {
  const card = await carte('Comptes par formule', 'pie', { 'source-table': 6, aggregation: [['count']], breakout: [['field', 43, null]] },
    { 'pie.show_legend': true, 'pie.show_total': true, 'pie.show_labels': false, 'pie.percent_visibility': 'both', 'pie.decimal_places': 3, 'pie.slice_threshold': 5 });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 760 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page);
  await page.getByTestId('viz-settings-button').click(); await page.waitForTimeout(600);
  await page.getByRole('tab', { name: 'Affichage' }).click(); await page.waitForTimeout(600);
  await page.getByText('Les deux', { exact: true }).click(); await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelectorAll('[data-testid=app-bar],[data-testid=qb-header]').forEach(e => e.style.setProperty('display', 'none', 'important'))); await page.waitForTimeout(1200);
  // survol du secteur Autre (le petit secteur gris)
  const paths = page.locator('[data-testid="query-visualization-root"] svg path');
  const n = await paths.count(); let best = null, bw = 1e9;
  for (let i = 0; i < n; i++) { const b = await paths.nth(i).boundingBox(); if (b && b.width > 5 && b.width * b.height < bw) { bw = b.width * b.height; best = i; } }
  const b = await paths.nth(best).boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height * 0.85); await page.waitForTimeout(700);
  const side = await page.getByTestId('chartsettings-sidebar').boundingBox().catch(() => null);
  const viz = await page.getByTestId('query-visualization-root').boundingBox();
  const x0 = side ? side.x : viz.x - 290;
  await mb.capturer(page, { x: x0, y: viz.y, width: Math.min(1220, viz.x + viz.width - x0), height: Math.min(673, viz.height) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
