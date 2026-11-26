const { mb, carte, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/custom-expressions-in-the-notebook-editor/paper_percentage.png';
const SP = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const c = await carte('Pourcentage de produits en papier', { 'source-table': 3, aggregation: [['aggregation-options', ['share', ['contains', ['field', 17, null], 'Paper']], { name: 'Percentage of paper products', 'display-name': 'Percentage of paper products' }]] }, 'scalar',
    { visualization_settings: { column_settings: { '["name","Percentage of paper products"]': { number_style: 'percent' } } } });
  const { page, fermer } = await ouvrirSur(`/question/${c.id}`, { largeur: 1100, hauteur: 700, ms: 2000 });
  await page.getByTestId('viz-settings-button').click(); await page.waitForTimeout(1200);
  await page.getByText('Pourcentage', { exact: true }).or(page.locator('input[value="Pourcentage"]')).first().click(); await page.waitForTimeout(800);
  await mb.capturer(page, { x: 0, y: 48, width: 1100, height: 652 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
