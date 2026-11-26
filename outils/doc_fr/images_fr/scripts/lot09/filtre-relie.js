// Mode édition, clic sur le filtre State : liaison des cartes + barre latérale du filtre
const mb = require('../../mb.js'); const edition = require('./edition.js');
const [dash, LOC, largeur, hauteur, echelle] = [process.argv[2], process.argv[3], +process.argv[4], +process.argv[5], +(process.argv[6] || 2)];
(async () => {
  const o = await edition(dash, { largeur, hauteur, echelle });
  await o.page.getByTestId('edit-dashboard-parameters-widget-container').getByText(process.env.FILTRE || 'State', { exact: true }).click();
  await mb.attendre(o.page, 1500);
  const f = await o.page.getByTestId('edit-dashboard-parameters-widget-container').boundingBox();
  await mb.capturer(o.page, { x: 0, y: f.y - 8, width: largeur, height: +(process.argv[7] || 0) || hauteur - (f.y - 8) }, LOC);
  console.log(mb.comparer(LOC));
  await o.fermer();
})().catch(e => { console.error(e); process.exit(1); });
