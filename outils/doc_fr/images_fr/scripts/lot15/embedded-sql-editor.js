// embedding/query-builder : éditeur SQL vide
const mb = require('../../mb.js');
const LOC = 'docs/latest/embedding/images/embedded-sql-editor.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'native', native: { query: '', 'template-tags': {} } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1240, hauteur: 820 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 1500);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/sql.png' });
  const bar = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 0, y: bar.y + bar.height, width: 1240, height: 820 - bar.height - 40 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
