const mb = require('../../mb.js'); const edition = require('./edition.js');
const LOC = 'cdn.metabase.com/learn/images/cross-filtering-using-a-chart-to-update-a-dashboard-filter/orders-by-state-click-behavior.png';
(async () => {
  const o = await edition(18, { largeur: 1240, hauteur: 900 });   // filtre State seul, sans cartes de texte
  const carte = o.carte('Orders by State');
  await carte.hover(); await o.page.waitForTimeout(500);
  await carte.locator('[aria-label="Comportement au clic"]').hover(); await o.page.waitForTimeout(800);
  const f = await o.page.getByTestId('edit-dashboard-parameters-widget-container').boundingBox().catch(() => null);
  const c = await carte.boundingBox();
  const y = (f ? f.y : c.y - 60) - 10;
  await mb.capturer(o.page, { x: c.x - 16, y, width: 1205, height: 569 }, LOC);
  console.log(mb.comparer(LOC));
  await o.fermer();
})().catch(e => { console.error(e); process.exit(1); });
