const mb = require('../../mb.js'); const { Q, hash, sansBarre } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/mongodb/chart-settings.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 700 });
  const vs = { 'graph.show_trendline': true, 'graph.y_axis.auto_range': false, 'graph.y_axis.min': 6, 'graph.y_axis.max': 8 };
  await page.goto(mb.url('/question#' + hash(Q(vs)))); await mb.attendre(page, 5000); await sansBarre(page);
  await page.getByTestId('viz-settings-button').click(); await mb.attendre(page, 1200);
  await page.getByRole('radio', { name: 'Axes' }).or(page.getByText('Axes', { exact: true })).first().click(); await page.waitForTimeout(1000);
  const sb = page.getByTestId('chartsettings-sidebar');
  const lib = sb.getByText('Libellé', { exact: true }).nth(1);
  const tabs = await sb.getByText('Axes', { exact: true }).first().boundingBox();
  await page.mouse.move(200, 500);
  for (let k = 0; k < 5; k++) { const lb = await lib.boundingBox(); const d = lb.y - (tabs.y + tabs.height + 2); if (Math.abs(d) < 4) break; await page.mouse.wheel(0, d); await page.waitForTimeout(600); }
  const min = sb.getByText('Min', { exact: true }).locator('xpath=following::input[1]'); console.log('min', await min.inputValue().catch(() => '?'));
  await min.click(); await page.waitForTimeout(400);
  if (process.argv[2] === 'voir') { await page.screenshot({ path: mb.TMP + '/cs.png' }); console.log(await page.getByTestId('chartsettings-sidebar').innerText().catch(e => e.message)); await fermer(); return; }
  const hb = await page.getByTestId('qb-header').boundingBox();
  await mb.capturer(page, { x: 0, y: hb.y, width: 1100, height: (await page.getByTestId('view-footer').boundingBox()).y - hb.y }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
