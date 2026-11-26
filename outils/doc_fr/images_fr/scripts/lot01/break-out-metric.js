// break-out-metric.png puis breakout-chart-explorer.png
const { mb, P } = require('./commun.js');
const { ouvrirEtat, ids } = require('./explo.js');
(async () => {
  const { page, fermer } = await ouvrirEtat({ f: [{ t: 'metric', i: ids.commandes }, { t: 'metric', i: ids.ca }] });
  await page.getByText('Nombre de commandes', { exact: true }).first().click(); await page.waitForTimeout(900);
  const h = await page.getByText('Explorer', { exact: true }).first().boundingBox();
  const m = await page.getByRole('menu').boundingBox();
  let LOC = P + 'break-out-metric.png';
  if (!process.env.SAUF1) await mb.capturer(page, { x: h.x - 16, y: h.y - 16, width: 528, height: m.y + m.height + 14 - (h.y - 16) }, LOC);
  console.log(mb.comparer(LOC));
  await page.getByRole('menuitem', { name: 'Ajouter un regroupement de série' }).click(); await page.waitForTimeout(1000);
  await page.locator('[data-position]').getByText(/Category/).first().click(); await mb.attendre(page, 2500);
  await page.mouse.move(5, 855); await page.waitForTimeout(400);
  LOC = P + 'breakout-chart-explorer.png';
  await mb.capturer(page, { x: 0, y: 52, width: 1466, height: 806 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
