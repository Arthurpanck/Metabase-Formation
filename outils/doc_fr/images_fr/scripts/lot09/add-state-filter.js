const mb = require('../../mb.js'); const edition = require('./edition.js');
const LOC = 'cdn.metabase.com/learn/images/cross-filtering-using-a-chart-to-update-a-dashboard-filter/add-state-filter.png';
(async () => {
  const o = await edition(20, { largeur: 1293, hauteur: 800, echelle: 1 });  // « Exemple de filtrage croisé », sans filtre
  await o.page.getByLabel('Ajouter un filtre ou un paramètre').click();
  await mb.attendre(o.page, 800);
  const item = o.page.getByText('Emplacement', { exact: true }).last();
  await item.hover(); await o.page.waitForTimeout(500);
  const h = await o.page.getByTestId('dashboard-header').boundingBox();
  await mb.capturer(o.page, { x: 0, y: h.y, width: 1293, height: 425 }, LOC);
  console.log(mb.comparer(LOC));
  await o.fermer();
})().catch(e => { console.error(e); process.exit(1); });
