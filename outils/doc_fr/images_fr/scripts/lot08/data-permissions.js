// tour-of-metabase : autorisations du groupe Tous les utilisateurs (vue par groupe, OSS)
const mb = require('../../mb.js'); const { sansBandeau } = require('./perm-commun.js');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/data-permissions.webp';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 600 });
  await page.goto(mb.url('/admin/permissions/data/group/1')); await mb.attendre(page, 1500);
  await sansBandeau(page);
  const t = await page.getByText(/^Autorisations pour/).first().boundingBox();
  await mb.capturer(page, { x: t.x - 12, y: t.y - 14, width: 1269, height: 338 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
