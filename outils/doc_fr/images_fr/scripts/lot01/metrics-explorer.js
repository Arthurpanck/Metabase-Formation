const { mb, P } = require('./commun.js');
const { ouvrirEtat, ids } = require('./explo.js');
const LOC = P + 'metrics-explorer.png';
(async () => {
  const { page, fermer } = await ouvrirEtat({ f: [{ t: 'metric', i: ids.avis }] });
  const pill = page.getByText('Nombre d’avis', { exact: true }).first();
  const bb = await pill.boundingBox();
  await page.mouse.click(bb.x + bb.width + 40, bb.y + 5); await page.waitForTimeout(500);
  await page.keyboard.type(' / Nombre de comm', { delay: 50 }); await page.waitForTimeout(1200);
  await page.getByText('Nombre de commandes', { exact: true }).last().click(); await page.waitForTimeout(600);
  await page.keyboard.type(' * 100, Panier', { delay: 60 }); await page.waitForTimeout(1200);
  await page.getByText('Panier moyen', { exact: true }).last().click(); await page.waitForTimeout(600);
  await page.getByRole('button', { name: 'Exécuter' }).click(); await mb.attendre(page, 2500);
  console.log(page.url());
  await page.getByText('Heure', { exact: true }).last().click(); await mb.attendre(page, 1200);
  await page.mouse.move(700, 120); await page.waitForTimeout(400);
  await mb.capturer(page, { x: 0, y: 52, width: 1466, height: 806 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
