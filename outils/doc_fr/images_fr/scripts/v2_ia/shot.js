// Capture exploratoire pleine page (échelle 1) : MB_BASE=... node shot.js <chemin> <sortie.png> [largeur] [hauteur]
const mb = require('../../mb.js');
(async () => {
  const [chemin, sortie, l, h] = process.argv.slice(2);
  const { page, fermer } = await mb.ouvrir({ largeur: +(l || 1440), hauteur: +(h || 900), echelle: 1 });
  await page.goto(mb.url(chemin)); await mb.attendre(page, 2500);
  await page.screenshot({ path: sortie, fullPage: true });
  console.log(page.url());
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
