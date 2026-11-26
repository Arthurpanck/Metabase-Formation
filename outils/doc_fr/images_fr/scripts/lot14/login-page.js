const mb = require('../../mb.js');
const LOC = 'docs/latest/configuring-metabase/images/login-page.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1055, hauteur: 784, sessionId: '00000000-0000-0000-0000-000000000000' });
  await page.goto(mb.url('/auth/login')); await mb.attendre(page, 1500);
  const champs = page.locator('input');
  await page.locator('input[name="username"], input[type="email"]').first().fill('admin@exemple.fr');
  await page.locator('input[type="password"]').first().fill('motdepasse');
  await page.mouse.move(5, 5); await page.waitForTimeout(400);
  await mb.capturer(page, null, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
