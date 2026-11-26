const { mb, hashQ, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/joins-in-metabase/orders-and-reviews.png';
const SP = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await ouvrirSur(`/question/notebook#${hashQ({ 'source-table': 2 })}`, { largeur: 1100, hauteur: 1000 });
  await page.getByRole('button', { name: 'Joindre des données' }).filter({ hasText: 'Joindre' }).last().click(); await page.waitForTimeout(1200);
  await page.screenshot({ path: SP + 'or1.png' });
  await page.getByText('Sample Database', { exact: true }).last().click(); await page.waitForTimeout(1000);
  await page.getByText('Reviews', { exact: true }).last().click(); await page.waitForTimeout(1500);
  await page.screenshot({ path: SP + 'or2.png' });
  const pop = page.getByText('Expression personnalisée').last();
  const p = await pop.boundingBox(); console.log(p);
  await mb.capturer(page, { x: 0, y: 48, width: 1100, height: Math.max(p.y + p.height + 50, 450) - 48 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
