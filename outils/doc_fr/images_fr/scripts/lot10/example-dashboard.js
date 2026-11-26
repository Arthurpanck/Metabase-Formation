const { mb, ouvrirSur } = require('./u.js'); const L = require('./lf.json');
const LOC = 'cdn.metabase.com/learn/images/linking-filters-in-dashboards/example-dashboard.png';
(async () => {
  const { page, fermer } = await ouvrirSur(`/dashboard/${L.d0}`, { largeur: 1000, hauteur: 700, ms: 4000 });
  await page.getByLabel('Modifier le tableau de bord').or(page.getByRole('button', { name: /Modifier ce tableau de bord|Modifier le tableau de bord/ })).first().click(); await page.waitForTimeout(2500); await page.mouse.move(500, 690); await page.waitForTimeout(600);
  await mb.capturer(page, null, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
