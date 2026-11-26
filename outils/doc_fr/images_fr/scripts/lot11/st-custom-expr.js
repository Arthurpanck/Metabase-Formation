// searching-tables : create-custom-expression — pastille de filtre « Title commence par Rustic ou se termine par Clock » + tableau
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/searching-your-tables-and-questions/create-custom-expression.webp';
const enc = o => Buffer.from(JSON.stringify(o)).toString('base64');
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1184, hauteur: 760 });
  const q = { 'source-table': 3, filter: ['or', ['starts-with', ['field', 17, null], 'Rustic'], ['ends-with', ['field', 17, null], 'Clock']] };
  await page.goto(mb.url('/question#' + enc({ dataset_query: { database: 1, type: 'query', query: q }, display: 'table', visualization_settings: {} })));
  await mb.attendre(page, 1200);
  const pill = await page.getByTestId('filter-pill').first().boundingBox();
  await mb.capturer(page, { x: 0, y: pill.y - 14, width: 1184, height: 593 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
