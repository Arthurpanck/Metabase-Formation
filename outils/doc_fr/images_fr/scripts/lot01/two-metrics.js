const { mb, P } = require('./commun.js');
const { ouvrirEtat, ids } = require('./explo.js');
const LOC = P + 'two-metrics.png';
(async () => {
  const { page, fermer } = await ouvrirEtat({ f: [{ t: 'metric', i: ids.commandes }, { t: 'metric', i: ids.ca }] });
  await page.getByText('Heure', { exact: true }).last().click(); await mb.attendre(page, 1200);
  const sb = page.getByText('Ventiler', { exact: true }).locator('xpath=ancestor::*[.//input][1]');
  await sb.getByText('État', { exact: true }).first().click(); await mb.attendre(page, 2500);
  await page.mouse.move(5, 855); await page.waitForTimeout(400);
  await mb.capturer(page, { x: 0, y: 52, width: 1466, height: 806 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
