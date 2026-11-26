const { mb, P } = require('./commun.js');
const { ouvrirEtat, ids } = require('./explo.js');
const LOC = P + 'filtered-metric.png';
(async () => {
  const { page, fermer } = await ouvrirEtat({ f: [{ t: 'metric', i: ids.commandes }, { t: 'metric', i: ids.ca }] }, { largeur: 700 });
  await page.getByRole('button', { name: 'Filtre' }).click(); await page.waitForTimeout(1000);
  await page.getByPlaceholder('Rechercher des dimensions…').or(page.getByPlaceholder(/Rechercher des dimensions/)).first().fill('Category'); await page.waitForTimeout(900);
  await page.screenshot({ path: '/tmp/images_fr/l01_dbg.png' });
  await page.getByText('Products - Category', { exact: true }).last().click(); await page.waitForTimeout(1200);
  await page.screenshot({ path: '/tmp/images_fr/l01_dbg2.png' });
  await page.getByText('Doohickey', { exact: true }).last().click(); await page.waitForTimeout(500);
  await page.getByRole('button', { name: /Ajouter un filtre|Appliquer|Mettre à jour/ }).last().click(); await mb.attendre(page, 2000);
  await page.mouse.move(5, 855);
  const h = await page.getByText('Explorer', { exact: true }).first().boundingBox();
  await mb.capturer(page, { x: h.x - 22, y: h.y - 20, width: 700 - (h.x - 22) - 4, height: 190 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
