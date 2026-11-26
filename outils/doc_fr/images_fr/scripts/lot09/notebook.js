// Capture d'un notebook : node notebook.js <chemin> <LOC> <largeur> [apercu]
const mb = require('../../mb.js');
const [chemin, LOC, largeur, apercu] = [process.argv[2], process.argv[3], +process.argv[4], process.argv[5]];
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur, hauteur: 1300 });
  await page.goto(mb.url(chemin));
  await mb.attendre(page, 1500);
  const haut = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  let bas;
  if (apercu) {
    await page.getByTestId('step-preview-button').last().click();
    await mb.attendre(page, 2500);
    bas = { y: haut.y + (+apercu), height: 0 };
  } else bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: haut.x - 28, y: haut.y - 25, width: largeur - (haut.x - 28), height: bas.y + bas.height + 25 - (haut.y - 25) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
