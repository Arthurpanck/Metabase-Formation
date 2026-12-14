// « Dupliquer » une carte du tableau de bord A (mode édition), sauvegarder ; controler.py recompte ensuite les questions.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const H = __dirname, ids = JSON.parse(fs.readFileSync(path.join(H, 'ids.json')));
  const sid = fs.readFileSync(path.join(H, '../../../../outils/metabase/session.txt'), 'utf8').trim();
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
  await ctx.addCookies([{ name: 'metabase.SESSION', value: sid, domain: 'localhost', path: '/' }]);
  const page = await ctx.newPage(); page.setDefaultTimeout(20000);
  await page.goto(`http://localhost:3000/dashboard/${ids.A}`); await page.locator('[data-testid=dashcard]').first().waitFor();
  await page.getByLabel('Modifier le tableau de bord').click();
  const carte = page.locator('[data-testid=dashcard]').first(); await carte.hover();
  const dup = carte.getByLabel('Dupliquer'); await dup.hover(); await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(H, 'captures', '9_dupliquer_infobulle.png') });
  await dup.click(); await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Sauvegarder', exact: true }).click();
  await page.getByLabel('Modifier le tableau de bord').waitFor(); await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(H, 'captures', '10_A_apres_dupliquer.png') });
  await b.close(); console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
