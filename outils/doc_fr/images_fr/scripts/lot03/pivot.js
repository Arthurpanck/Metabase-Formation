const { mb, carte, tableau } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/pivot.png';
(async () => {
  const card = await carte('Produits par tranche de prix et catégorie', 'table', { 'source-table': 3, aggregation: [['count']],
    breakout: [['field', 44, { binning: { strategy: 'num-bins', 'num-bins': 8 } }], ['field', 18, null]] },
    { 'table.pivot': true, 'table.pivot_column': 'CATEGORY', 'table.cell_column': 'count' });
  const { page, fermer, haut } = await tableau(card.id, { largeur: 900, hauteur: 600 });
  await mb.capturer(page, { x: haut.x, y: haut.y, width: 554, height: 295 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
