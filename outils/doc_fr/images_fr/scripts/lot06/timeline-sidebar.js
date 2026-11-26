const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/timeline-sidebar.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]],
    filter: ['between', ['field', 13, null], '2026-10-01', '2027-12-31'] } }, display: 'line', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64')));
  await mb.attendre(page, 2500);
  await page.getByTestId('view-footer').locator('button').last().click();
  await mb.attendre(page);
  const sb = page.getByTestId('sidebar-right');
  console.log(await sb.innerText());
  for (const nom of ['Communications galactiques', 'Grands événements historiques']) {
    const ligne = await sb.getByText(nom).boundingBox();
    for (const cb of await sb.locator('input[type=checkbox]').all()) { const b = await cb.boundingBox().catch(() => null) || await cb.locator('..').boundingBox();
      if (b && Math.abs(b.y + b.height / 2 - ligne.y - ligne.height / 2) < 15) { await cb.click({ force: true }); break; } }
    await page.waitForTimeout(500);
  }
  await sb.getByText('Communications galactiques').click();
  await mb.attendre(page);
  await page.mouse.move(1290, 790);
  await page.waitForTimeout(500);
  const s = await sb.boundingBox();
  const t = await page.getByTestId('chart-container').getByText('Created At: Mois').boundingBox();
  const g = await sb.getByText('Grands événements historiques').boundingBox();
  await mb.capturer(page, { x: s.x + s.width - 960, y: s.y, width: 960, height: Math.max(t.y + t.height, g.y + g.height) + 20 - s.y }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
