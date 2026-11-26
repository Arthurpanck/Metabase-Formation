const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/model-list-edit.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1512, hauteur: 700 });
  await page.goto(mb.url('/model/222/metadata')); await mb.attendre(page, 2000);
  await page.getByText('Paramètres', { exact: true }).click(); await mb.attendre(page, 1200);
  await page.getByText('Liste', { exact: true }).click(); await mb.attendre(page, 2000);
  await page.mouse.move(5, 695); await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/images_fr/lot06_ml.png' });
  await mb.capturer(page, { x: 0, y: 0, width: 1512, height: 480 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
