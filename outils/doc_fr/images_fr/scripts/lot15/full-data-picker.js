// full-app-ui-components : sélecteur de données de départ (mini-sélecteur de la v65)
const mb = require('../../mb.js');
const LOC = 'docs/latest/embedding/images/full-data-picker.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(mb.url('/question/notebook')); await mb.attendre(page, 1200);
  const t = await page.getByText('Choisissez vos données de départ').first().boundingBox();
  const pop = await page.getByText('Parcourir tout').boundingBox();
  await mb.capturer(page, { x: 0, y: t.y - 30, width: 1250, height: pop.y + pop.height + 60 - (t.y - 30) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
