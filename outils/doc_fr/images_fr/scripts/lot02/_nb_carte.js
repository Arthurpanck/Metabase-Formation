// node _nb_carte.js <cas> : éditeur de requêtes sur Accounts
const { mb, carte, union, pad } = require('./_c.js');
const P = 'docs/latest/questions/images/';
const A = 6, LAT = 57, LON = 21, PAYS = 56, SEATS = 33;
const CAS = {
  'pin-data-shape': { q: { 'source-table': A, fields: [24, 62, 37, 36, 43, 33, LAT, LON].map(i => ['field', i, null]) }, apercus: ['step-data-0-0'], fin: 'step-data-0-0' },
  'region-map-query': { q: { 'source-table': A, aggregation: [['avg', ['field', SEATS, null]]], breakout: [['field', PAYS, null]] }, apercus: ['step-summarize-0-0'], fin: 'step-summarize-0-0' },
  'bin-by-latlong': { q: { 'source-table': A, aggregation: [['count']], breakout: [['field', LAT, { binning: { strategy: 'bin-width', 'bin-width': 1 } }]] }, binning: true, fin: 'step-summarize-0-0' },
};
(async () => {
  const k = process.argv[2], c = CAS[k], LOC = P + k + '.png';
  const card = await carte('Comptes', 'table', c.q);
  const { page, fermer } = await mb.ouvrir({ largeur: c.binning ? 1500 : 1300, hauteur: c.binning ? 1400 : 1000 });
  await page.goto(mb.url(`/question/${card.id}/notebook`)); await mb.attendre(page, 1500);
  for (const id of c.apercus || []) { await page.getByTestId(id).getByTestId('step-preview-button').click(); await mb.attendre(page, 1500); }
  let extra = null;
  if (c.binning) {
    await page.getByTestId('step-summarize-0-0').getByLabel('add icon').last().click();
    await page.waitForTimeout(800);
    const pop = page.getByRole('dialog').last();
    const pb = await pop.boundingBox(); await page.mouse.move(pb.x + pb.width / 2, pb.y + pb.height / 2);
    for (let i = 0; i < 6 && !(await pop.getByText('Longitude', { exact: true }).first().isVisible().catch(() => false)); i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(300); }
    const lon = pop.getByText('Longitude', { exact: true }).first();
    const lb = await lon.boundingBox(); console.log('lon', lb, pb);
    await lon.evaluate(e => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(500);
    console.log('lon2', await lon.boundingBox());
    await lon.hover(); await page.waitForTimeout(500);
    const lb2 = await lon.boundingBox(); let best = null;
    for (const e of await pop.getByText(/Regroupement en classes automatique/i).all()) { const b = await e.boundingBox(); if (b && (!best || Math.abs(b.y - lb2.y) < Math.abs(best.b.y - lb2.y))) best = { e, b }; }
    await page.mouse.click(best.b.x + best.b.width / 2, best.b.y + best.b.height / 2); await page.waitForTimeout(800);
    await page.mouse.move(lb2.x + 40, lb2.y + lb2.height / 2); await page.waitForTimeout(800);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
    const boxes = [];
    for (const d of await page.getByRole('dialog').all()) { const b = await d.boundingBox(); if (b && b.width > 5) boxes.push(b); }
    extra = union(...boxes);
  }
  if (!c.binning) { await page.mouse.move(5, 995); await page.waitForTimeout(300); }
  const a = await page.getByTestId('step-data-0-0').boundingBox();
  const f = await page.getByTestId(c.fin).boundingBox();
  let u = union(a, f); if (extra) u = union(u, extra);
  if (c.binning) { const ab = await page.getByTestId('action-buttons').boundingBox().catch(() => null); if (ab) u = union(u, ab); u.x = Math.max(u.x, 20); }
  await mb.capturer(page, pad(u, 14), LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
