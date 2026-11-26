const { mb, P, sql } = require('./commun.js');
const LOC = P + 'save-snippet.png';
(async () => {
  const { page, fermer } = await sql('SELECT\n  *\nFROM orders AS o\n  LEFT JOIN products AS p ON o.product_id = p.id\nWHERE\n  p.category = {{category}}', {}, { largeur: 900, hauteur: 600, executer: false, echelle: 2 });
  const ed = page.locator('.cm-content').first(); await ed.click();
  await page.keyboard.press('Control+End');
  for (let i = 0; i < 3; i++) await page.keyboard.press('Shift+ArrowUp');
  await page.keyboard.press('Shift+Home');
  await page.keyboard.press('Shift+Control+ArrowRight'); await page.keyboard.press('Shift+ArrowRight');
  await page.waitForTimeout(500);
  // le sens de la sélection est inversé (fin -> début) ; on la refait dans l'ordre via l'API de CodeMirror si disponible
  const l4 = page.locator('.cm-line').nth(3); const b4 = await l4.boundingBox();
  await page.mouse.click(b4.x + 140, b4.y + b4.height / 2, { button: 'right' }); await page.waitForTimeout(900);
  await page.getByText('Enregistrer comme extrait de code').hover(); await page.waitForTimeout(400);
  const l1 = await page.locator('.cm-line').first().boundingBox();
  await mb.capturer(page, { x: 0, y: l1.y - 12, width: 431, height: 183 }, LOC, { largeurMax: 862 });
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
