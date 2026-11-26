// Métadonnées de table (admin) : champ JSON « Payload » de resultats_enquete_suivi_brut, menu « Déplier le JSON » ouvert.
const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/unfold-json-setting.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 1250 });
  page.setDefaultTimeout(60000);
  await page.goto(mb.url('/admin/datamodel/database/2/schema/2:public/table/23/field/205')); await mb.attendre(page, 3000);
  const titre = page.getByText('Déplier le JSON', { exact: true });
  // faire défiler le panneau de droite pour placer « Déplier le JSON » vers le bas, comme l'original
  await titre.evaluate(e => { let c = e.parentElement; while (c && !(/(auto|scroll)/.test(getComputedStyle(c).overflowY) && c.scrollHeight > c.clientHeight)) c = c.parentElement; if (c) c.scrollTop += Math.max(0, e.getBoundingClientRect().top - 1040); });
  await page.waitForTimeout(800);
  const box = titre.locator('xpath=ancestor::*[.//input][1]').locator('input').first();
  await box.click(); await page.waitForTimeout(1000);
  const opts = await page.getByRole('option').allInnerTexts(); console.log(opts);
  await page.getByRole('option', { name: 'Oui' }).hover(); await page.waitForTimeout(500);
  const champs = await page.getByText('Champs', { exact: true }).boundingBox();
  const x0 = champs.x - 22;
  await mb.capturer(page, { x: x0, y: 70, width: 1440 - x0 - 10, height: 1170 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
