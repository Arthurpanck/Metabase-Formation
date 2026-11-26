const { mb, carte, reglages, zoneReglages } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/viz-options.png';
(async () => {
  const card = await carte('Produits par catégorie (barres horizontales)', 'row', { 'source-table': 3, aggregation: [['count']], breakout: [['field', 18, null]] });
  const { page, fermer } = await reglages(card.id, 'Données', { largeur: 1420, hauteur: 740, sansEntete: true });
  await mb.capturer(page, await zoneReglages(page, 1395, 668), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
