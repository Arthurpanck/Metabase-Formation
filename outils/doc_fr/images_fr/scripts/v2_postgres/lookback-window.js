const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/lookback-window.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1340, hauteur: 1300 });
  await page.goto(mb.url('/data-studio/transforms/1/settings')); await mb.attendre(page, 1500);
  await page.mouse.click(273, 36); await page.waitForTimeout(800);
  const sw = page.getByRole('switch').first();
  if (!(await sw.isChecked())) { await sw.click({ force: true }); await mb.attendre(page, 1500); }
  const champ = page.getByText('Champ à vérifier pour les nouvelles valeurs').locator('xpath=ancestor::*[.//input][1]').locator('input').first();
  if ((await champ.inputValue()) !== 'Created At') {
    await champ.click(); await page.waitForTimeout(600);
    await page.getByRole('option', { name: 'Created At' }).first().click(); await mb.attendre(page, 1500);
  }
  const nb = page.getByPlaceholder('p. ex. 4'); await nb.fill('4'); await nb.press('Tab'); await mb.attendre(page, 1000);
  const unite = page.locator('input').filter({ has: page.locator('xpath=.') }).and(page.locator('input[value="jours"], input[value="heures"]')).first();
  if ((await unite.inputValue()) !== 'heures') { await unite.click(); await page.waitForTimeout(500); await page.getByRole('option', { name: 'heures' }).click(); await mb.attendre(page, 1000); }
  const cle = page.getByPlaceholder('Choisir des colonnes');
  if (await cle.count()) { await cle.click(); await page.waitForTimeout(600); await page.getByRole('option', { name: /^ID$/ }).first().click(); await mb.attendre(page, 1000); await page.mouse.click(1000, 1250); await page.waitForTimeout(500); }
  await unite.click(); await page.keyboard.press('Escape');   // focus bleu sur l'unité, comme l'original
  await page.waitForTimeout(6000);   // laisser partir le toast
  const t = await page.getByText('Transformation incrémentale', { exact: true }).boundingBox();
  const fin = await page.getByText('Clé de fusion', { exact: true }).boundingBox();
  const clip = { x: t.x - 22, y: t.y - 22, width: 1340 - 40 - (t.x - 22) + 2, height: fin.y + 150 - (t.y - 22) };
  await mb.capturer(page, clip, LOC);
  console.log(clip, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
