const { mb, carte, tableau } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/table.png';
(async () => {
  const card = await carte('Tous les produits (tableau)', 'table', { 'source-table': 3 });
  const { page, fermer, haut } = await tableau(card.id, { largeur: 1140, hauteur: 700 });
  await mb.capturer(page, { x: haut.x, y: haut.y, width: 1130, height: 431 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
