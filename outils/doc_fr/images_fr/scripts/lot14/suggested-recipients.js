const mb = require('../../mb.js'); const E = require('./etat.json');
const LOC = 'docs/latest/configuring-metabase/images/suggested-recipients.png';
const S = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/l14/';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${E.dashBleu}`)); await mb.attendre(page, 2000);
  await page.getByRole('button', { name: /abonnement/i }).first().click().catch(async () => { await page.locator('.Icon-subscription').first().click(); });
  await mb.attendre(page, 1000);
  await page.screenshot({ path: S + 'sr1.png' });
  await page.getByText('Envoyez par e-mail').click();
  await mb.attendre(page, 1000);
  const champ = page.getByPlaceholder(/adresse|e-mail|nom/i).first();
  await champ.click(); await page.waitForTimeout(1000);
  // cadrage sans le libellé « To » (non traduit dans Metabase FR)
  const b = await champ.boundingBox();
  await mb.capturer(page, { x: b.x - 8, y: b.y - 8, width: b.width + 16, height: 262 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
