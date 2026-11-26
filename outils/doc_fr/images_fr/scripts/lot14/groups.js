const mb = require('../../mb.js');
const LOC = 'docs/latest/people-and-groups/images/groups.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900 });
  await page.goto(mb.url('/admin/people/groups')); await mb.attendre(page, 1200);
  await page.screenshot({ path: mb.TMP + '/g.png' });
  await mb.capturer(page, { x: 0, y: 0, width: 1300, height: 560 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
