const mb = require('../../mb.js');
(async () => {
  const [chemin, sortie, w, h] = process.argv.slice(2);
  const { page, fermer } = await mb.ouvrir({ largeur: +(w||1440), hauteur: +(h||900), echelle: 1 });
  await page.goto(mb.url(chemin)); await mb.attendre(page, 1500);
  await page.screenshot({ path: sortie });
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
