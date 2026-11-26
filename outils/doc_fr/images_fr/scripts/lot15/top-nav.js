// full-app-ui-components : barre de navigation supérieure
const mb = require('../../mb.js'); const u = require('./user.json');
const LOC = 'docs/latest/embedding/images/top-nav.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1264, hauteur: 700, sessionId: u.session });
  await page.goto(mb.url('/')); await mb.attendre(page, 1200);
  await page.getByLabel('Afficher/masquer la barre latérale').click(); await page.waitForTimeout(800);
  await mb.capturer(page, page.getByTestId('app-bar'), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
