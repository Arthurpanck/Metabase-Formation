// filters (SQL) : data-browser — référence des données, Champs dans Orders
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/adding-filters-to-dashboards-with-sql-questions/data-browser.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 1150 });
  await page.goto(mb.url('/reference/databases/1/tables/2/fields')); await mb.attendre(page, 1200);
  await mb.capturer(page, { x: 324, y: 52, width: 1116, height: 945 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
