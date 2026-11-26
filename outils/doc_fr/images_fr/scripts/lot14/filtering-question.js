const mb = require('../../mb.js');
const LOC = 'docs/latest/permissions/images/filtering-question.png';
const SQL = 'SELECT\n  id AS "ID",\n  name AS "Name",\n  created_at AS "Created At",\n  state AS "State"\nFROM\n  People';
(async () => {
  const q = { dataset_query: { database: 1, type: 'native', native: { query: SQL, 'template-tags': {} } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 930, hauteur: 900 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 1500);
  await page.getByTestId('native-query-editor-container').getByRole('button', { name: /exécuter|Lancer|Obtenir/i }).first().click().catch(async () => { await page.keyboard.press('Control+Enter'); });
  await mb.attendre(page, 2000);
  await page.mouse.move(400, 800); await page.waitForTimeout(600);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/l14/fq.png' });
  const b = await page.getByText('Sample Database', { exact: true }).first().boundingBox();
  await mb.capturer(page, { x: 0, y: b.y - 16, width: 930, height: 530 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
