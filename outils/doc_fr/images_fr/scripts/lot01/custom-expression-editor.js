const { mb, P, adhocNotebook } = require('./commun.js');
const LOC = P + 'custom-expression-editor.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: 1000 });
  await page.goto(adhocNotebook({ 'source-table': 2 })); await mb.attendre(page);
  await page.getByRole('button', { name: 'Résumer' }).click(); await page.waitForTimeout(800);
  await page.getByText(/Expression personnalisée/).first().click(); await page.waitForTimeout(800);
  await page.locator('.cm-content').first().click();
  await page.keyboard.insertText('DistinctI'); await page.waitForTimeout(1200);
  await page.keyboard.press('Enter'); await page.waitForTimeout(1500);
  const h = await page.getByText('Résumer', { exact: true }).filter({ visible: true }).first().boundingBox();
  const sp = await page.getByText('En savoir plus').filter({ visible: true }).last().boundingBox();
  await mb.capturer(page, { x: h.x - 12, y: h.y - 12, width: 1000, height: sp.y + sp.height + 20 - (h.y - 12) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
