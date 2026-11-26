const { mb, hashQ, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/custom-expressions-in-the-notebook-editor/field-formula.png';
const SP = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await ouvrirSur(`/question/notebook#${hashQ({ 'source-table': 2 })}`, { largeur: 1100, hauteur: 1000 });
  await page.getByRole('button', { name: 'Colonne personnalisée' }).filter({ hasText: 'Colonne' }).last().click(); await page.waitForTimeout(1000);
  await page.locator('.cm-content').first().click();
  await page.keyboard.type('[Discount] / [Subtotal]', { delay: 20 }); await page.waitForTimeout(400);
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(300);
  await page.getByTestId('expression-name').fill('Discount percentage'); await page.waitForTimeout(400);
  const t = await page.getByRole('button', { name: 'Terminé' }).last().boundingBox();
  await mb.capturer(page, { x: 0, y: 48, width: 1100, height: t.y + t.height + 30 - 48 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
