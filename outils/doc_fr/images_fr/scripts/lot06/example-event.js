const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/example-event.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]], filter: ['between', ['field', 13, null], '2027-01-01', '2028-12-31'] } }, display: 'line', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1030, hauteur: 860 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64')));
  await mb.attendre(page, 2500);
  await page.getByTestId('view-footer').locator('button').last().click();
  await mb.attendre(page);
  const ligne = await page.getByTestId('sidebar-right').getByText('Lancements de produits').boundingBox();
  for (const cb of await page.getByTestId('sidebar-right').locator('input[type=checkbox]').all()) { const b = await cb.boundingBox().catch(()=>null) || await cb.locator('..').boundingBox(); if (b && Math.abs(b.y + b.height/2 - ligne.y - ligne.height/2) < 15) { await cb.click({ force: true }); console.log('coché'); break; } }
  await mb.attendre(page);
  await page.getByTestId('sidebar-right').getByLabel('Fermer').first().click().catch(async () => { await page.getByTestId('view-footer').locator('button').last().click(); });
  await mb.attendre(page, 1500);
  // position x : interpolation entre les libellés janvier 2027 et janvier 2028
  const pos = await page.evaluate(() => { const o = {}; for (const t of document.querySelectorAll('[data-testid=chart-container] text')) { const r = t.getBoundingClientRect(); o[t.textContent.trim()] = { x: r.x + r.width / 2, y: r.y }; } return o; });
  console.log(Object.keys(pos)); await page.screenshot({path:'/tmp/images_fr/lot06_ev.png'});
  const a = pos['janvier 2028'], b = pos['octobre 2028'];
  const x = a.x + (b.x - a.x) * (247 / 274);
  // icône : juste sous l'axe, au-dessus des libellés
  for (const dy of [-14, -12, -16, -10, -18]) { await page.mouse.move(x, a.y + dy); await page.waitForTimeout(400);
    if (await page.getByText('Lancement du produit').isVisible().catch(() => false)) { console.log('ok', dy); break; } }
  const c = await page.getByTestId('chart-container').boundingBox();
  await mb.capturer(page, { x: c.x, y: c.y, width: c.width, height: c.height + 2 }, LOC);
  console.log(c, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
