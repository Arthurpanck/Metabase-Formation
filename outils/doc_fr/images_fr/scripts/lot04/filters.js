const { mb, LOT, tableauFiltres } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/filters.png';
(async () => {
  const { d } = await tableauFiltres();
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1500);
  const f = await page.getByTestId('dashboard-parameters-widget-container').first().boundingBox();
  const c = await page.getByTestId('dashcard').nth(1).boundingBox(), c0 = await page.getByTestId('dashcard').nth(0).boundingBox();
  f.x = c0.x - 4;
  await mb.capturer(page, { x: f.x - 4, y: f.y - 4, width: c.x + c.width - f.x + 16, height: c.y + c.height - f.y + 20 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
