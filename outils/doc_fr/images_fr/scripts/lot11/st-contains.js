// searching-tables : contains-cust-exp — pastille « Title contient Marble », éditeur d'expression personnalisée avec startsWith(
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/searching-your-tables-and-questions/contains-cust-exp.png';
const enc = o => Buffer.from(JSON.stringify(o)).toString('base64');
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900 });
  const q = { 'source-table': 3, filter: ['contains', ['field', 17, null], 'Marble', { 'case-sensitive': false }] };
  await page.goto(mb.url('/question#' + enc({ dataset_query: { database: 1, type: 'query', query: q }, display: 'table', visualization_settings: {} })));
  await mb.attendre(page, 1200);
  await page.getByTestId('filter-pill').first().click(); await page.waitForTimeout(700);
  const pop = page.getByRole('dialog').filter({ visible: true }).last();
  if (process.argv[2] === 'y') { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  await pop.getByText('Title', { exact: true }).first().click(); await page.waitForTimeout(700);
  await page.getByText('Expression personnalisée', { exact: true }).filter({ visible: true }).first().click(); await page.waitForTimeout(800);
  await page.keyboard.press('Control+A'); await page.keyboard.press('Backspace'); await page.keyboard.type('startsWith('); await page.waitForTimeout(1200);
  if (process.argv[2] === 'x') { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  await mb.capturer(page, { x: 0, y: 70, width: 880, height: 700 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
