const { mb, P } = require('./commun.js');
const { ouvrirExplorateur } = require('./explo.js');
const LOC = P + 'compare-metrics.png';
(async () => {
  const { page, fermer } = await ouvrirExplorateur({ largeur: 860 });
  const pill = page.getByText('Nombre de commandes', { exact: true }).first();
  const bb = await pill.boundingBox();
  await page.mouse.click(bb.x + bb.width + 60, bb.y + 5); await page.waitForTimeout(500);
  await page.keyboard.type(',rec', { delay: 80 }); await page.waitForTimeout(1500);
  const h = await page.getByText('Explorer', { exact: true }).first().boundingBox();
  const pop = await page.getByText('Parcourir tout').locator('xpath=ancestor::*[@data-position or @role="listbox" or @role="dialog"][1]').boundingBox().catch(() => null);
  const R = pop ? pop.x + pop.width + 12 : 1000;
  const B = pop ? pop.y + pop.height + 12 : h.y + 200;
  await mb.capturer(page, { x: h.x - 22, y: h.y - 16, width: Math.min(860, R) - (h.x - 22), height: B - (h.y - 16) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
