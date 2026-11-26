const { mb, P } = require('./commun.js');
const { ouvrirEtat, ids } = require('./explo.js');
const LOC = P + 'math-with-metrics.png';
(async () => {
  const { page, fermer } = await ouvrirEtat({ f: [{ t: 'metric', i: ids.ca }] }, { largeur: 820 });
  const pill = page.getByText('Recettes', { exact: true }).first();
  const bb = await pill.boundingBox();
  await page.mouse.click(bb.x + bb.width + 40, bb.y + 5); await page.waitForTimeout(500);
  await page.keyboard.type(' / (Nombre de comm', { delay: 50 }); await page.waitForTimeout(1200);
  await page.getByText('Nombre de commandes', { exact: true }).last().click(); await page.waitForTimeout(600);
  await page.keyboard.type(' + 100) *', { delay: 60 }); await page.waitForTimeout(1500);
  await page.screenshot({ path: '/tmp/images_fr/l01_dbg.png' });
  const h = await page.getByText('Explorer', { exact: true }).first().boundingBox();
  await mb.capturer(page, { x: h.x - 22, y: h.y - 16, width: 750, height: 188 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
