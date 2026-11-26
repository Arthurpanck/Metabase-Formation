// full-app-ui-components : barre latérale (Parcourir > Bases de données)
const mb = require('../../mb.js'); const u = require('./user.json'); const nettoyer = require('./_nettoyer.js');
const LOC = 'docs/latest/embedding/images/sidebar-without-models.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1270, hauteur: 900, sessionId: u.session });
  await page.goto(mb.url('/browse/databases')); await mb.attendre(page, 1500);
  await nettoyer(page);
  const bar = await page.getByTestId('app-bar').boundingBox();
  const c = await page.getByText('Corbeille', { exact: true }).boundingBox();
  await mb.capturer(page, { x: 0, y: bar.y + bar.height, width: 1270, height: c.y + c.height + 16 - (bar.y + bar.height) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
