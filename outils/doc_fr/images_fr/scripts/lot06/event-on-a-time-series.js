const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/event-on-a-time-series.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } }, display: 'line', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1030, hauteur: 720 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64')));
  await mb.attendre(page, 2500);
  await page.getByTestId('view-footer').locator('button').last().click();
  await mb.attendre(page);
  await page.getByTestId('sidebar-right').getByText('Événements de Recherche spa').click();
  await page.getByTestId('sidebar-right').getByRole('checkbox').last().check().catch(()=>{});
  await mb.attendre(page);
  await page.getByTestId('sidebar-right').getByLabel('Fermer').first().click().catch(async () => { await page.getByTestId('view-footer').locator('button').last().click(); });
  await mb.attendre(page, 1500);
  // position x : interpolation entre les libellés janvier 2027 et janvier 2028
  const pos = await page.evaluate(() => { const o = {}; for (const t of document.querySelectorAll('[data-testid=chart-container] text')) { const r = t.getBoundingClientRect(); o[t.textContent.trim()] = { x: r.x + r.width / 2, y: r.y }; } return o; });
  console.log(Object.keys(pos)); await page.screenshot({path:'/tmp/images_fr/lot06_ev.png'});
  const a = pos['janvier 2027'], b = pos['janvier 2028'];
  const x = a.x + (b.x - a.x) * (93 / 365);
  // icône : juste sous l'axe, au-dessus des libellés
  for (const dy of [-14, -12, -16, -10, -18]) { await page.mouse.move(x, a.y + dy); await page.waitForTimeout(400);
    if (await page.getByText('L’anomalie').isVisible().catch(() => false)) { console.log('ok', dy); break; } }
  const c = await page.getByTestId('chart-container').boundingBox();
  await mb.capturer(page, { x: c.x, y: c.y, width: c.width, height: c.height + 2 }, LOC);
  console.log(c, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
