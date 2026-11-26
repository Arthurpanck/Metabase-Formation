// node _resume_sidebar.js <cas>  : graphique + barre latérale Résumer
const { mb, carte } = require('./_c.js');
const P = 'docs/latest/questions/images/';
const CAS = {
  'summarize-timeseries': { name: 'Commandes par mois', display: 'line', q: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } },
  'summarize-timeseries-breakout': { name: 'Commandes par mois et par catégorie', display: 'line', q: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }], ['field', 18, { 'source-field': 14 }]] } },
  'combo-chart-data-1': { name: 'Avis et note moyenne par trimestre', display: 'table', q: { 'source-table': 4, aggregation: [['count'], ['avg', ['field', 19, null]]], breakout: [['field', 55, { 'temporal-unit': 'quarter' }]] } },
  'combo-chart-data-2': { name: 'Note moyenne par mois et par catégorie', display: 'table', q: { 'source-table': 4, aggregation: [['avg', ['field', 19, null]]], breakout: [['field', 55, { 'temporal-unit': 'month' }], ['field', 18, { 'source-field': 65 }]] }, vs: { 'table.pivot': false } },
  'histogram-bins': { name: 'Commandes par prix du produit', display: 'bar', q: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 44, { 'source-field': 14, binning: { strategy: 'default' } }]] } },
};
(async () => {
  const k = process.argv[2], c = CAS[k], LOC = P + k + '.png';
  const card = await carte(c.name, c.display, c.q, c.vs || {});
  const L = 1300; const { page, fermer } = await mb.ouvrir({ largeur: L, hauteur: 860 });
  await page.goto(mb.url(`/question/${card.id}`));
  await mb.attendre(page, 1500);
  await page.getByTestId('qb-header-action-panel').getByRole('button', { name: /Résumer/ }).click();
  await mb.attendre(page, 1200);
  const sb = page.getByTestId('sidebar-right');
  if (c.scroll) {
    const el = sb.getByText(c.scroll, { exact: true }).last();
    await el.scrollIntoViewIfNeeded(); await el.hover(); await page.waitForTimeout(500);
  } else await page.mouse.move(1290, 5);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  const s = await sb.boundingBox();
  const top = await page.getByTestId('qb-header').boundingBox();
  const y = top.y + top.height + 1;
  const foot = await page.getByTestId('view-footer').boundingBox().catch(() => null);
  const bas = foot ? foot.y : 880;
  await mb.capturer(page, { x: 0, y, width: L, height: Math.min(bas, s.y + s.height) - y - 14 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
