const mb = require('../../mb.js');
const LOC = 'docs/latest/configuring-metabase/images/EmailCredentials.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 1000 });
  await page.goto(mb.url('/admin/settings/email')); await mb.attendre(page, 1500);
  await page.getByRole('button', { name: 'Modifier la configuration' }).click(); await mb.attendre(page, 800);
  await page.evaluate(() => document.activeElement && document.activeElement.blur()); await page.waitForTimeout(300);
  await mb.capturer(page, page.getByRole('dialog'), LOC);   // fenêtre fermée sans enregistrer
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
