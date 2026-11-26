// usage: MB_BASE=... node _voir.js <chemin> <sortie.png> [largeur] [hauteur]
const mb = require('../../mb.js');
(async () => {
  const [p, out, w, h] = process.argv.slice(2);
  const { page, fermer } = await mb.ouvrir({ largeur: +w || 1440, hauteur: +h || 900, echelle: 1 });
  page.setDefaultTimeout(60000);
  await page.goto(mb.url(p)); await mb.attendre(page, 2000);
  await page.screenshot({ path: out }); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
