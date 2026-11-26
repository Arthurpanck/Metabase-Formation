// full-app-ui-components : accueil sans navigation supérieure ni latérale
const mb = require('../../mb.js'); const u = require('./user.json'); const nettoyer = require('./_nettoyer.js');
const LOC = 'docs/latest/embedding/images/no-top-no-side.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1293, hauteur: 800, sessionId: u.session });
  await page.goto(mb.url('/')); await mb.attendre(page, 1500);
  await page.getByLabel('Afficher/masquer la barre latérale').click(); await page.waitForTimeout(800);
  await nettoyer(page);
  const bar = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 0, y: bar.y + bar.height, width: 1293, height: 641 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
