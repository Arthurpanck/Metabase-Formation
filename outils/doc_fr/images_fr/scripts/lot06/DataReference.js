const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/DataReference.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'native', native: { query: 'select *\nfrom products;' } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1222, hauteur: 640 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64')));
  await mb.attendre(page);
  await page.getByTestId('run-button').first().click();
  await mb.attendre(page, 1500);
  if (!(await page.getByTestId('sidebar-right').getByText('PRODUCTS', { exact: true }).isVisible())) { await page.getByLabel('En savoir plus sur vos données').click(); await mb.attendre(page); }
  await page.getByTestId('sidebar-right').getByText('PRODUCTS', { exact: true }).click();
  await mb.attendre(page);
  const main = await page.getByTestId('query-builder-main').boundingBox();
  const side = await page.getByTestId('sidebar-right').boundingBox();
  await page.mouse.move(5, 600);
  await page.getByTestId('native-query-editor').click(); await page.keyboard.press('Control+End');
  await page.waitForTimeout(400);
  await mb.capturer(page, { x: main.x, y: main.y, width: side.x + side.width - main.x, height: 540 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
