// full-app-ui-components : barre de navigation latérale (accueil d'un utilisateur)
const mb = require('../../mb.js'); const u = require('./user.json'); const nettoyer = require('./_nettoyer.js');
const LOC = 'docs/latest/embedding/images/side-nav.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1265, hauteur: 800, sessionId: u.session });
  await page.goto(mb.url('/')); await mb.attendre(page, 1500);
  await nettoyer(page);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/sn.png' });
  const last = await page.getByText('Astuces Metabase').boundingBox();
  await mb.capturer(page, { x: 0, y: 0, width: 1265, height: last.y + last.height + 30 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
