// embedding/public-links : réglage Activer le partage public
const mb = require('../../mb.js');
const LOC = 'docs/latest/embedding/images/enable-public-sharing.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url('/admin/settings/public-sharing')); await mb.attendre(page, 1200);
  const t = await page.getByText('Activer le partage public', { exact: true }).boundingBox();
  const a = await page.getByText('Activé', { exact: true }).first().boundingBox();
  await mb.capturer(page, { x: t.x - 12, y: t.y - 14, width: 590, height: a.y + a.height + 14 - (t.y - 14) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
