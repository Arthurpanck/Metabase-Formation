const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/FinishedSegment.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1250, hauteur: 800 });
  await page.goto(mb.url('/admin/datamodel/segments')); await mb.attendre(page, 1500);
  await page.getByText('Filtrer par table').click(); await page.waitForTimeout(700);
  await page.screenshot({ path: '/tmp/images_fr/lot06_as.png' });
  await page.getByRole('option', { name: 'Orders' }).or(page.locator('[data-position]').last().getByText('Orders', { exact: true })).first().click(); await mb.attendre(page, 1200);
  await page.mouse.move(1435, 795);
  const f = await page.getByText(/^nom$/i).filter({ visible: true }).first().boundingBox();
  const btn = await page.getByText('Nouveau segment').boundingBox();
  const vide = await page.getByText('Grosses commandes').boundingBox();
  console.log(vide);
  const x0 = f.x - 34, y0 = btn.y - 16;
  await mb.capturer(page, { x: x0, y: y0, width: btn.x + btn.width + 25 - x0, height: (vide ? vide.y + vide.height + 30 : y0 + 260) - y0 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
