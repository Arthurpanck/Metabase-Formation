// full-app-ui-components : sélecteur de données simple (liste des tables, Orders sélectionné)
const mb = require('../../mb.js');
const LOC = 'docs/latest/embedding/images/data-picker.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 2 } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(mb.url('/question/notebook#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 1200);
  await page.getByTestId('data-step-cell').first().click(); await page.waitForTimeout(1000);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/dp.png' });
  const d = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const pop = await page.getByText('Reviews', { exact: true }).last().boundingBox();
  await page.getByText('Orders', { exact: true }).last().hover(); await page.waitForTimeout(300);
  await mb.capturer(page, { x: 0, y: d.y - 14, width: 1200, height: Math.max(pop.y + pop.height, d.y + 200) + 40 - (d.y - 14) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
