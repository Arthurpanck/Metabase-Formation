// Exploration : ouvre une URL, capture la fenêtre dans le bloc-notes, éventuellement tape un message.
//   MB_BASE=... node explorer.js <chemin> <sortie.png> [message]
const mb = require('../../mb.js');
(async () => {
  const [chemin, sortie, msg] = process.argv.slice(2);
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900, echelle: 1 });
  await page.goto(mb.url(chemin)); await mb.attendre(page, 2000);
  if (msg) {
    const ed = page.locator('[contenteditable="true"], textarea').first();
    await ed.click(); await page.keyboard.type(msg); await page.keyboard.press('Enter');
    await page.waitForTimeout(15000); await mb.attendre(page, 2000);
  }
  await page.screenshot({ path: sortie });
  console.log(page.url());
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
