const { mb, carte, tableau } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/add-column.png';
(async () => {
  const card = await carte('Produits (fournisseur, prix, note)', 'table', { 'source-table': 3, fields: [['field', 34, null], ['field', 44, null], ['field', 16, null], ['field', 63, null]] });
  const { page, fermer, haut } = await tableau(card.id, { largeur: 1000 });
  await page.getByRole('button', { name: 'Ajouter une colonne' }).click(); await page.waitForTimeout(800);
  await mb.capturer(page, { x: haut.x + 24, y: haut.y, width: 850, height: 217 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
