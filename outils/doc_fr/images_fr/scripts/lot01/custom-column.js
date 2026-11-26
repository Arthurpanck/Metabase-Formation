const { mb, P, carte, notebook } = require('./commun.js');
const LOC = P + 'custom-column.png';
(async () => {
  const c = await carte('Produits', { 'source-table': 3 });
  const { page, fermer } = await notebook(c.id, { largeur: 1000, hauteur: 900 });
  await page.getByRole('button', { name: 'Colonne personnalisée' }).click();
  await page.waitForTimeout(800);
  const ed = page.locator('.cm-content').first(); await ed.click();
  await page.keyboard.insertText('case(contains([Title], "Enormous"), "Big", "Small")');
  await page.waitForTimeout(500);
  await page.keyboard.press('Escape').catch(()=>{});
  await page.getByPlaceholder(/nom/i).first().fill('Size');
  await page.waitForTimeout(800);
  await page.screenshot({ path: process.env.DBG || '/tmp/images_fr/l01_cc.png' });
  const haut = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  await mb.capturer(page, { x: haut.x - 16, y: haut.y - 16, width: 940, height: 630 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
