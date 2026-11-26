const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/automatic-insights.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']],
    breakout: [['field', 13, { 'temporal-unit': 'month' }], ['field', 18, { 'source-field': 14 }]] } }, display: 'line', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1080, hauteur: 900 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64')));
  await mb.attendre(page, 2500);
  const pos = await page.evaluate(() => { const o = {}; for (const t of document.querySelectorAll('[data-testid=chart-container] text')) { const r = t.getBoundingClientRect(); o[t.textContent.trim()] = { x: r.x + r.width / 2, y: r.y }; } return o; });
  const a = pos['janvier 2027'], b = pos['janvier 2028'];
  console.log(Object.keys(pos));
  const x = a.x + (b.x - a.x) * (2 / 12);   // mars 2027 environ
  const c = await page.getByTestId('chart-container').boundingBox();
  const r = await mb.api('POST', '/dataset', q.dataset_query);
  const row = r.data.rows.find(x => x[0].startsWith('2027-03') && x[1] === 'Widget'); console.log(row);
  const ys = Object.entries(pos).filter(([k]) => /^\d+$/.test(k)).map(([k, v]) => [+k, v.y]).sort((p, q) => p[0] - q[0]);
  const [v0, y0] = ys[0], [v1, y1] = ys[ys.length - 1];
  const yy = y0 + (row[2] - v0) * (y1 - y0) / (v1 - v0) + 8; // centre du libellé ≈ +8
  let ok = false;
  for (const dy of [0, -2, 2, -4, 4, -6, 6, -8, 8, 10, -10]) { await page.mouse.click(x, yy + dy); await page.waitForTimeout(700);
    if (await page.getByText('Insights automatiques').first().isVisible().catch(() => false)) { ok = true; break; } await page.keyboard.press('Escape'); }
  console.log('menu', ok);
  const it = page.getByText('Insights automatiques').first();
  console.log(await it.innerText());
  await it.hover(); await page.waitForTimeout(400);
  const v = await page.getByTestId('visualization-root').boundingBox();
  await mb.capturer(page, { x: v.x, y: v.y, width: v.width, height: Math.max(v.height, 0) }, LOC);
  console.log(c, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
