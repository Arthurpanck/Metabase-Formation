// v65 : « Ajoutez vos données » (barre latérale) ouvre la fenêtre « Ajouter des données », onglet CSV
// (choix de la collection de destination) : équivalent actuel du menu Add Data > Upload CSV. Téléversements activés sur la base 2 (3003).
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/next-steps/upload-to-collection.webp';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 800 });
  page.setDefaultTimeout(60000);
  await page.goto(mb.url('/collection/15')); await mb.attendre(page, 2500);
  await page.getByText('Ajoutez vos données').click(); await page.waitForTimeout(2000);
  await page.getByRole('dialog').getByText('CSV', { exact: true }).click(); await page.waitForTimeout(2000);
  await page.mouse.move(700, 700);
  await mb.capturer(page, page.getByRole('dialog').locator('section, [class*=content]').first().or(page.getByRole('dialog')).first(), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
