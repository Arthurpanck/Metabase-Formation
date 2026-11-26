// usage: node _voir.js <chemin> [sortie.png] [largeur] [hauteur]
const mb = require('../../mb.js');
(async () => {
  const [p, out = '/tmp/images_fr/v2p_voir.png', l = 1440, h = 900] = process.argv.slice(2);
  const { page, fermer } = await mb.ouvrir({ largeur: +l, hauteur: +h, echelle: 1 });
  await page.goto(mb.url(p)); await mb.attendre(page, 1500);
  await page.screenshot({ path: out });
  console.log(page.url());
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
