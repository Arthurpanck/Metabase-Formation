// Vérification dans l'interface : sur le tableau de bord A, « Visualiser autrement » → Aire → Sauvegarder (fenêtre)
// → Sauvegarder (tableau de bord). Captures dans ./captures. Puis controler.py relit l'API.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const H = __dirname, ids = JSON.parse(fs.readFileSync(path.join(H, 'ids.json')));
  const sid = fs.readFileSync(path.join(H, '../../../../outils/metabase/session.txt'), 'utf8').trim();
  const out = path.join(H, 'captures'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
  await ctx.addCookies([{ name: 'metabase.SESSION', value: sid, domain: 'localhost', path: '/' }]);
  const page = await ctx.newPage(); page.setDefaultTimeout(20000);
  const shot = (n) => page.screenshot({ path: path.join(out, n + '.png') });
  await page.goto(`http://localhost:3000/dashboard/${ids.A}`);
  await page.locator('[data-testid=dashcard]').first().waitFor(); await page.waitForTimeout(1500);
  await shot('1_A_avant');
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).first().waitFor();
  const carte = page.locator('[data-testid=dashcard]').first();
  await carte.hover();
  const icone = carte.getByRole('img', { name: 'lineandbar icon' });
  await icone.hover(); await page.waitForTimeout(800); await shot('2_infobulle');
  await icone.click();
  const dlg = page.getByRole('dialog');
  await dlg.getByText('Gérer les données').waitFor();
  await dlg.getByRole('img', { name: 'Aire', exact: true }).click();
  await page.waitForFunction(() => !!document.querySelector('input[value="area"]:checked'));
  await page.waitForTimeout(800); await shot('3_fenetre_aire');
  await dlg.getByRole('button', { name: 'Sauvegarder', exact: true }).click();
  await dlg.waitFor({ state: 'detached' });
  await page.getByRole('button', { name: 'Sauvegarder', exact: true }).click();
  await page.getByLabel('Modifier le tableau de bord').waitFor(); await page.waitForTimeout(1500);
  await shot('4_A_apres');
  await page.goto(`http://localhost:3000/dashboard/${ids.B}`);
  await page.locator('[data-testid=dashcard]').first().waitFor(); await page.waitForTimeout(1500);
  await shot('5_B_apres');
  await page.goto(`http://localhost:3000/question/${ids.card}`);
  await page.waitForTimeout(4000); await shot('6_question_apres');
  await b.close(); console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
