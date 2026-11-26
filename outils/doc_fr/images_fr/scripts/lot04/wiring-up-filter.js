const { mb, LOT, tableauInteractif } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/wiring-up-filter.png';
(async () => {
  const { d } = await tableauInteractif({ mapperCat1: false, largeur1: 10 });
  const { page, fermer } = await mb.ouvrir({ largeur: 1398, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1000);
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.waitForTimeout(800);
  await page.getByTestId('edit-dashboard-parameters-widget-container').getByText('Category').click();
  await page.waitForTimeout(1200);
  const f = await page.getByTestId('edit-dashboard-parameters-widget-container').boundingBox();
  await mb.capturer(page, { x: 0, y: f.y - 2, width: 1398, height: 619 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
