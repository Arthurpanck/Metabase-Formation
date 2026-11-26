const { mb, hashQ, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/custom-expressions-in-the-notebook-editor/paper_products.png';
const SP = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await ouvrirSur(`/question/notebook#${hashQ({ 'source-table': 3 })}`, { largeur: 1100, hauteur: 1000 });
  await page.getByRole('button', { name: 'Résumer' }).filter({ hasText: 'Résumer' }).last().click(); await page.waitForTimeout(1000);
  await page.getByText('Expression personnalisée').last().click(); await page.waitForTimeout(800);
  await page.locator('.cm-content').first().click();
  await page.keyboard.type('Share(contains([Title], "Paper"', { delay: 15 }); await page.waitForTimeout(400);
  await page.getByTestId('expression-name').fill('Percentage of paper products'); await page.waitForTimeout(400);
  await page.screenshot({ path: SP + 'pp.png' });
  const t = await page.getByRole('button', { name: 'Terminé' }).last().boundingBox();
  await mb.capturer(page, { x: 0, y: 48, width: 1100, height: t.y + t.height + 30 - 48 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
