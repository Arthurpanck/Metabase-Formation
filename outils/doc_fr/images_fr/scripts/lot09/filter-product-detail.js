const mb = require('../../mb.js'); const edition = require('./edition.js');
const LOC = 'cdn.metabase.com/learn/images/custom-destinations-choose-what-happens-when-people-click-on-charts-in-your-dashboard/filter-product-detail.png';
(async () => {
  const o = await edition(35, { largeur: 1503, hauteur: 767 });   // Product Detail
  await o.page.getByTestId('edit-dashboard-parameters-widget-container').getByText('ID', { exact: true }).click();
  await mb.attendre(o.page, 1500);
  await mb.capturer(o.page, null, LOC);
  console.log(mb.comparer(LOC));
  await o.fermer();
})().catch(e => { console.error(e); process.exit(1); });
