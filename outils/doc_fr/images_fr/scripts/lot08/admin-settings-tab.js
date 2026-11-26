// tour-of-metabase : l'onglet Paramètres du panneau d'administration
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/admin-settings-tab.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 831 });
  await page.goto(mb.url('/admin/settings/general')); await mb.attendre(page, 2000);
  await mb.capturer(page, null, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
