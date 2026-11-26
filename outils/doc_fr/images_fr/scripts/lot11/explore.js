// exploration : node explore.js <chemin> [clic texte...] -> capture fenêtre /tmp/images_fr/explore.png
const mb = require('../../mb.js');
(async () => {
  const [chemin, ...clics] = process.argv.slice(2);
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900, echelle: 1 });
  await page.goto(mb.url(chemin)); await mb.attendre(page, 1200);
  for (const c of clics) {
    if (c.startsWith('type:')) { await page.keyboard.type(c.slice(5)); await page.waitForTimeout(600); continue; }
    if (c.startsWith('tid:')) { await page.getByTestId(c.slice(4)).first().click(); await page.waitForTimeout(800); continue; }
    if (c.startsWith('role:')) { const [r, n] = c.slice(5).split('='); await page.getByRole(r, { name: n }).filter({ visible: true }).first().click(); await page.waitForTimeout(800); continue; }
    await page.getByText(c, { exact: true }).filter({ visible: true }).first().click(); await page.waitForTimeout(800);
  }
  await page.screenshot({ path: '/tmp/images_fr/explore.png' });
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
