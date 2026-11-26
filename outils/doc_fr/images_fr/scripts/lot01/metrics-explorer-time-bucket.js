// metrics-explorer-time-bucket.png (une métrique) puis metrics-explorer-time-bucket-comparison.png (trois)
const { mb, P } = require('./commun.js');
const { ouvrirEtat, ids } = require('./explo.js');
const ETAT3 = 'eyJmIjpbeyJ0IjoiZXhwcmVzc2lvbiIsImkiOiJleHByZXNzaW9uOk5vbWJyZSBk4oCZYXZpcyAvIE5vbWJyZSBkZSBjb21tYW5kZXMgKiAxMDAiLCJuIjoiTm9tYnJlIGTigJlhdmlzIC8gTm9tYnJlIGRlIGNvbW1hbmRlcyAqIDEwMCIsIlQiOlt7InQiOiJtZXRyaWMiLCJzIjoibWV0cmljOjM4NSJ9LHsidCI6Im9wZXJhdG9yIiwibyI6Ii8ifSx7InQiOiJtZXRyaWMiLCJzIjoibWV0cmljOjM4MyJ9LHsidCI6Im9wZXJhdG9yIiwibyI6IioifSx7InQiOiJjb25zdGFudCIsInYiOjEwMH1dfSx7InQiOiJtZXRyaWMiLCJpIjozODZ9XSwidCI6W3siaSI6InRpbWUiLCJ0IjoidGltZSIsImwiOiJDcmVhdGVkIEF0IiwiZCI6ImxpbmUiLCJEIjpbeyJpIjowLCJkIjoiY2FiZjYzODAtMDVhZS0zYzM3LWE1NWItNWQwODNkZTc5M2Q2In0seyJpIjoxLCJkIjoiOWNiMzM4MWEtNDM3ZS0zOTdmLWJhZGItYmQyMjdjNzllYjVlIn0seyJpIjoyLCJkIjoiZmQ4ZDhjMDktMTk3MS0zNzFhLWI0NDUtM2FhZjA5MjNhNDJjIn1dfV0sImEiOiJ0aW1lIn0=';
async function une(etat, LOC, w, h) {
  const { page, fermer } = await ouvrirEtat(etat);
  if (typeof etat === 'string') { await page.goto(mb.url('/explore#' + etat)); await mb.attendre(page, 1800); }
  await page.getByText('Heure', { exact: true }).last().click(); await mb.attendre(page, 1200);
  const sb = page.getByText('Ventiler', { exact: true }).first();
  const hh = page.getByText('Heure', { exact: true }).first();
  await hh.hover(); await page.waitForTimeout(400);
  const row = hh.locator('xpath=ancestor::*[.//button][1]');
  const btns = row.locator('button'); console.log('boutons', await btns.count());
  await btns.last().click(); await page.waitForTimeout(1000);
  await page.mouse.move(700, 120); await page.waitForTimeout(400);
  await page.screenshot({ path: '/tmp/images_fr/l01_dbg.png' });
  const b = await sb.boundingBox();
  await mb.capturer(page, { x: b.x - 26, y: b.y - 22, width: w, height: h }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
}
(async () => {
  if (!process.env.SEUL2) await une({ f: [{ t: 'metric', i: ids.avis }] }, P + 'metrics-explorer-time-bucket.png', 323, 418);
  await une(ETAT3, P + 'metrics-explorer-time-bucket-comparison.png', 323, 550);
})().catch(e => { console.error(e); process.exit(1); });
