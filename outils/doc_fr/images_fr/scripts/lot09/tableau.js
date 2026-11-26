// Capture du haut d'un tableau de résultats : node tableau.js <url> <LOC> <largeur> <hauteurCapture> [colonne de départ]
const mb = require('../../mb.js');
const [chemin, LOC, largeur, hc] = [process.argv[2], process.argv[3], +process.argv[4], +process.argv[5]];
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur, hauteur: hc + 300 });
  await page.goto(mb.url(chemin));
  await mb.attendre(page, 2500);
  const t = await page.getByTestId('table-root').or(page.getByRole('grid')).first().boundingBox();
  await mb.capturer(page, { x: t.x, y: t.y, width: Math.min(t.width, largeur - t.x), height: hc }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
