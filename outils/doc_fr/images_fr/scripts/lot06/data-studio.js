const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/data-studio.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 700 });
  await page.goto(mb.url('/data-studio')); await mb.attendre(page, 1500);
  await page.getByRole('link', { name: 'Couche sémantique' }).click(); await mb.attendre(page, 1500);
  console.log(page.url());
  await page.mouse.move(1435, 695); await page.waitForTimeout(300);
  await mb.capturer(page, null, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
