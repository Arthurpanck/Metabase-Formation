const { mb, P, tag, barreVariables } = require('./commun.js');
const LOC = P + 'table-variable.png';
(async () => {
  const q = 'SELECT\n  count(*) AS "Count"\nFROM\n  {{table}}';
  const a = tag('table', { 'display-name': 'Table', type: 'table', 'table-id': 2 });
  const card = { dataset_query: { database: 1, type: 'native', native: { query: q, 'template-tags': { table: a } } }, display: 'scalar', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1012, hauteur: 940 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(card)).toString('base64'))); await mb.attendre(page, 1200);
  await page.getByTestId('run-button').filter({ visible: true }).first().click().catch(() => {}); await mb.attendre(page, 1500);
  const sb = page.getByTestId('sidebar-right');
  if (!(await sb.getByText('Variables et paramètres').isVisible().catch(() => false))) await barreVariables(page);
  await sb.getByText('Orders', { exact: true }).last().click(); await page.waitForTimeout(1000);
  await page.mouse.move(300, 930); await page.waitForTimeout(400);
  await page.screenshot({ path: '/tmp/images_fr/l01_dbg.png' });
  const e = await page.getByTestId('native-query-editor-container').boundingBox();
  await mb.capturer(page, { x: 0, y: e.y, width: 1012, height: Math.min(845, 940 - e.y) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
