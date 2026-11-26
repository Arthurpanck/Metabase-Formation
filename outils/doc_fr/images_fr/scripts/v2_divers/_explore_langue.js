const mb = require('../../mb.js');
const S = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 792, sessionId: 'aucune' });
  page.setDefaultTimeout(90000);
  await page.goto(mb.url('/setup')); await mb.attendre(page, 2500);
  await page.getByRole('button', { name: /C’est parti/ }).click(); await page.waitForTimeout(2000);
  const sel = page.locator('input[value="French"]').first();
  console.log(await sel.evaluate(e => e.outerHTML.slice(0, 400)));
  await sel.click(); await page.waitForTimeout(1000);
  const opts = await page.getByRole('option').allInnerTexts(); console.log(opts.join(' | '));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
