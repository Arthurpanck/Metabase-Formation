const mb = require('../../mb.js'); const edition = require('./edition.js');
const LOC = 'cdn.metabase.com/learn/images/customer-lookup-tool/add-id-filter.png';
(async () => {
  const o = await edition(33, { largeur: 1759, hauteur: 800 });   // Outil de consultation des clients, sans filtre
  await o.page.getByLabel('Ajouter un filtre ou un paramètre').click();
  await mb.attendre(o.page, 800);
  await o.page.getByText('ID', { exact: true }).last().hover(); await o.page.waitForTimeout(500);
  const h = await o.page.getByTestId('dashboard-header').boundingBox();
  await mb.capturer(o.page, { x: 0, y: h.y, width: 1759, height: 432 }, LOC);
  console.log(mb.comparer(LOC));
  await o.fermer();
})().catch(e => { console.error(e); process.exit(1); });
