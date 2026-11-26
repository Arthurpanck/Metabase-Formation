const mb = require('../../mb.js');
const LOC = 'docs/latest/people-and-groups/images/AdminBar.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1250, hauteur: 900 });
  await page.goto(mb.url('/admin/people')); await mb.attendre(page, 1200);
  await mb.capturer(page, { x: 0, y: 0, width: 1250, height: 440 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
