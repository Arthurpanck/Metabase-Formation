const { mb, LOT, tableauLies } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/linked-filter.png';
(async () => {
  const d = await tableauLies();
  const { page, fermer } = await mb.ouvrir({ largeur: 1069, hauteur: 800 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1000);
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.waitForTimeout(800);
  await page.getByTestId('edit-dashboard-parameters-widget-container').getByText('City').click();
  await page.waitForTimeout(1000);
  await page.getByRole('tab', { name: 'Filtres liés' }).click().catch(async () => page.getByText('Filtres liés').click());
  await page.waitForTimeout(800);
  const f = await page.getByTestId('edit-dashboard-parameters-widget-container').boundingBox();
  await mb.capturer(page, { x: 0, y: f.y - 4, width: 1069, height: 374 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
