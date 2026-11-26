const { mb, hashQ, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/custom-expressions-in-the-notebook-editor/filter-expression.png';
const SP = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const q = { 'source-table': 3, filter: ['or', ['starts-with', ['field', 17, null], 'Enormous'], ['ends-with', ['field', 17, null], 'Computer']] };
  const { page, fermer } = await ouvrirSur(`/question/notebook#${hashQ(q)}`, { largeur: 1100, hauteur: 1000 });
  await page.getByTestId('step-preview-button').nth(1).click(); await page.waitForTimeout(2500);
  await page.getByText(/Enormous/).first().click(); await page.waitForTimeout(1000);
  await page.screenshot({ path: SP + 'fe.png' });
  const f = await page.getByText('Filtre', { exact: true }).filter({ visible: true }).first().boundingBox();
  await mb.capturer(page, { x: 0, y: f.y - 20, width: 1100, height: 560 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
