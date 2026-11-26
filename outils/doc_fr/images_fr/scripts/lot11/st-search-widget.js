// searching-tables : search-widget — clic sur la pastille « Title commence par rustic », popover d'édition du filtre
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/searching-your-tables-and-questions/search-widget.png';
const enc = o => Buffer.from(JSON.stringify(o)).toString('base64');
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  const q = { 'source-table': 3, filter: ['starts-with', ['field', 17, null], 'rustic', { 'case-sensitive': false }] };
  await page.goto(mb.url('/question#' + enc({ dataset_query: { database: 1, type: 'query', query: q }, display: 'table', visualization_settings: {} })));
  await mb.attendre(page, 1200);
  await page.getByTestId('filter-pill').first().click(); await page.waitForTimeout(800);
  const pop = await page.getByRole('dialog').filter({ visible: true }).last().boundingBox();
  await mb.capturer(page, { x: 0, y: 60, width: 730, height: pop.y + pop.height + 70 - 60 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
