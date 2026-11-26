// data-permissions : page des permissions de données de la Sample Database, avant toute modification
const mb = require('../../mb.js'); const { sansBandeau } = require('./perm-commun.js');
const LOC = 'cdn.metabase.com/learn/images/guide-to-data-permissions/automatic-data-settings.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1512, hauteur: 500 });
  await page.goto(mb.url('/admin/permissions/data/database/1')); await mb.attendre(page, 1500);
  await sansBandeau(page);
  await mb.capturer(page, { x: 0, y: 65, width: 1512, height: 365 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
