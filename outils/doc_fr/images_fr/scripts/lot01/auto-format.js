const { mb, P, carte, notebook } = require('./commun.js');
const LOC = P + 'auto-format.png';
(async () => {
  const c = await carte('Produits', { 'source-table': 3 });
  const { page, fermer } = await notebook(c.id, { largeur: 1100, hauteur: 900 });
  await page.getByRole('button', { name: 'Colonne personnalisée' }).click();
  await page.waitForTimeout(800);
  const ed = page.locator('.cm-content').first(); await ed.click();
  await page.keyboard.insertText('case([Rating] >= 4, "Great", [Rating] = 3, "Meh", "Poor")');
  await page.waitForTimeout(2000);
  const btns = await page.locator('[aria-label]').evaluateAll(bs => bs.map(b => (b.getAttribute('aria-label') || '') + '|' + b.textContent.trim() + '|' + (b.dataset.testid || '')));
  console.log(btns.join('\n'));
  console.log(await page.getByLabel('Navigateur de fonctions').evaluate(b => b.parentElement.outerHTML.replace(/<svg.*?<\/svg>/g,'<svg/>').slice(0, 1500)));
  if (process.env.GO) {
    const f = page.getByLabel(process.env.GO).first(); await f.click(); await page.waitForTimeout(500);
    await f.hover(); await page.waitForTimeout(800);
    const haut = await page.getByText('Colonne personnalisée', { exact: true }).filter({ visible: true }).first().boundingBox();
    await mb.capturer(page, { x: haut.x - 14, y: haut.y - 14, width: 1076, height: 492 }, LOC);
    console.log(mb.comparer(LOC));
  }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
