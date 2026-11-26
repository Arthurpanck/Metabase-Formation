const { mb, carte } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/visualize-native.png';
(async () => {
  const card = await carte('Produits par catégorie (SQL)', 'bar', 'SELECT\n  category,\n  count(*)\nFROM\n  products\nGROUP BY\n  category;', {}, 'native');
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 860 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 1200);
  // ouvrir l'éditeur SQL (bouton « Ouvrir l'éditeur » / chevron)
  await page.getByText(/Ouvrir l.éditeur/i).first().click(); await mb.attendre(page, 1000);
  await page.getByTestId('viz-type-button').click(); await page.waitForTimeout(900);
  await page.getByTestId('more-charts-toggle').click(); await page.waitForTimeout(700);
  const side = await page.getByTestId('chart-type-sidebar').boundingBox();
  console.log(side);
  await mb.capturer(page, { x: side.x, y: side.y, width: 1300, height: 740 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
