const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/EditMessage.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 1300 });
  await page.goto(mb.url('/admin/datamodel/segment/1')); await mb.attendre(page, 2000);
  const t = await page.getByText(/^Raison des modifications$/i).filter({ visible: true }).first().boundingBox();
  const a = await page.getByText('Annuler', { exact: true }).filter({ visible: true }).last().boundingBox();
  const x0 = t.x - 40, y0 = t.y - 14;
  await mb.capturer(page, { x: x0, y: y0, width: 612, height: a.y + a.height + 34 - y0 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
