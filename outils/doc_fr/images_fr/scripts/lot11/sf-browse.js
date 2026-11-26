// filters (SQL) : learn-about-this-table — Parcourir > Sample Database, survol de Orders puis de l'icône livre (infobulle)
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/adding-filters-to-dashboards-with-sql-questions/learn-about-this-table.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url('/browse/databases/1')); await mb.attendre(page, 1200);
  const carte = page.getByText('Orders', { exact: true }).first();
  await carte.hover(); await page.waitForTimeout(600);
  await page.getByLabel('En savoir plus sur cette table', { exact: true }).nth(4).hover(); await page.waitForTimeout(800);
  if (process.argv[2] === 'x') { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  await mb.capturer(page, { x: 340, y: 170, width: 1100, height: 305 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
