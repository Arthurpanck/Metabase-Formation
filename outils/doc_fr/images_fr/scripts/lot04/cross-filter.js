const { mb, LOT, tableauInteractif, mapCat } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/cross-filter.png';
(async () => {
  const { d } = await tableauInteractif({ clicCat: { type: 'crossfilter', parameterMapping: mapCat }, defCat: ['Widget'], mapperCat1: false });
  const { page, fermer } = await mb.ouvrir({ largeur: 1072, hauteur: 800 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 2500);
  const dc = await page.getByTestId('dashcard').first().boundingBox();
  await page.mouse.move(dc.x + dc.width * 0.82, dc.y + dc.height * 0.6);
  await page.waitForTimeout(800);
  const f = await page.getByTestId('parameter-widget').first().boundingBox();
  const c2 = await page.getByTestId('dashcard').nth(1).boundingBox();
  await mb.capturer(page, { x: f.x - 28, y: f.y - 20, width: c2.x + c2.width - f.x + 54, height: c2.y + c2.height - f.y + 40 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
