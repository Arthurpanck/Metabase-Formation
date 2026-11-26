const { mb, LOT, tableauInteractif, mapCat } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/update-a-dashboard-filter.png';
(async () => {
  const { d } = await tableauInteractif({ clicCat: { type: 'crossfilter', parameterMapping: mapCat }, largeur1: 10 });
  const { page, fermer } = await mb.ouvrir({ largeur: 1396, hauteur: 800 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1000);
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.waitForTimeout(800);
  await page.getByTestId('dashcard').first().hover();
  await page.getByLabel('Comportement au clic').first().click();
  await page.waitForTimeout(1200);
  const f = await page.getByTestId('edit-dashboard-parameters-widget-container').boundingBox();
  await mb.capturer(page, { x: 0, y: f.y - 2, width: 1396, height: 503 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
