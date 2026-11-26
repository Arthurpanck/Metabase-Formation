// node _boxplot.js <cas>
const { mb, carte } = require('./_c.js');
const P = 'docs/latest/questions/images/';
const CAS = {
  'box-plot': { metrics: ['PRICE'], vs: { column_settings: { '["name","PRICE"]': { number_style: 'currency', currency: 'USD' } } }, L: 940, H: 900 },
  'box-plot-settings': { metrics: ['PRICE'], panneau: 'Affichage', coupe: 45 },
  'box-plot-second-breakout': { metrics: ['PRICE', 'RATING'], panneau: 'Données', coupe: 45, vs: { series_settings: { RATING: { axis: 'right' } } } },
};
(async () => {
  const k = process.argv[2], c = CAS[k], LOC = P + k + '.png';
  const card = await carte('Prix par catégorie', 'boxplot', { 'source-table': 3, 'order-by': [['asc', ['field', 18, null]]] },
    Object.assign({ 'graph.dimensions': ['CATEGORY'], 'graph.metrics': c.metrics, 'graph.show_values': false }, c.vs || {}));
  const L = c.L || 1440, H = c.H || 860;
  const { page, fermer } = await mb.ouvrir({ largeur: L, hauteur: H });
  await page.goto(mb.url(`/question/${card.id}`));
  await mb.attendre(page, 2000);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  const top = await page.getByTestId('qb-header').boundingBox();
  const foot = await page.getByTestId('view-footer').boundingBox();
  const y = top.y + top.height;
  if (!c.panneau) {
    // survol de la boîte Gizmo
    const box = await page.locator('[data-testid="query-visualization-root"], main').first().boundingBox();
    const g = await page.getByText('Gizmo', { exact: true }).last().boundingBox();
    await page.mouse.move(g.x + g.width / 2, g.y - 300); await page.waitForTimeout(900);
    await mb.capturer(page, { x: 0, y, width: L, height: foot.y - y - (c.coupe || 0) }, LOC);
  } else {
    await page.getByTestId('viz-settings-button').click();
    await mb.attendre(page, 1000);
    await page.getByRole('tab', { name: c.panneau }).or(page.getByRole('radio', { name: c.panneau })).first().click().catch(e => console.log('onglet?', e.message));
    await page.waitForTimeout(800);
    await page.mouse.move(L - 5, H - 5);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
    await mb.capturer(page, { x: 0, y, width: L, height: foot.y - y - (c.coupe || 0) }, LOC);
  }
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
