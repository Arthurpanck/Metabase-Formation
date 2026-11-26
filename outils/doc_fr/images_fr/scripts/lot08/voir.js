// usage: node voir.js <chemin> <sortie.png> [largeur] [hauteur]   (exploration, échelle 1)
const mb = require('../../mb.js');
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: +(process.argv[4]||1440), hauteur: +(process.argv[5]||900), echelle: 1 });
  await page.goto(mb.url(process.argv[2])); await mb.attendre(page, 1500);
  await page.screenshot({ path: process.argv[3] }); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
