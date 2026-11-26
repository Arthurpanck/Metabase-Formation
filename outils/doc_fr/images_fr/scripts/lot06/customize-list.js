const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/customize-list.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1512, hauteur: 700 });
  await page.goto(mb.url('/model/222/metadata')); await mb.attendre(page, 2000);
  await page.getByText('Paramètres', { exact: true }).click(); await mb.attendre(page, 1200);
  await page.getByText('Liste', { exact: true }).click(); await mb.attendre(page, 2000);
  await page.getByText('Personnaliser la mise en page de la liste').click(); await mb.attendre(page, 1500);
  // retirer Ean, glisser Rating dans la zone de droite
  const ean = await page.getByText('Ean', { exact: true }).filter({ visible: true }).first().boundingBox();
  await page.mouse.click(ean.x + ean.width + 14, ean.y + ean.height / 2); await page.waitForTimeout(600);
  const r = await page.getByText('Rating', { exact: true }).filter({ visible: true }).last().boundingBox();
  const price = await page.getByText('Price', { exact: true }).filter({ visible: true }).first().boundingBox();
  await page.mouse.move(r.x - 10, r.y + r.height / 2); await page.mouse.down();
  for (let i = 1; i <= 15; i++) { await page.mouse.move(r.x - 10 + (price.x + 120 - r.x + 10) * i / 15, r.y + r.height / 2 + (price.y + price.height / 2 - r.y - r.height / 2) * i / 15); await page.waitForTimeout(40); }
  await page.mouse.up(); await page.waitForTimeout(800);
  // ouvrir le choix de l'icône
  const ico = await page.getByText('Personnaliser les colonnes de la liste').boundingBox();
  await page.mouse.click(ico.x + 40, ico.y + 70); await page.waitForTimeout(800);
  await page.screenshot({ path: '/tmp/images_fr/lot06_cl.png' });
  const bar = await page.getByText('Requête', { exact: true }).boundingBox();
  await mb.capturer(page, { x: 0, y: 66, width: 1512, height: 540 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
