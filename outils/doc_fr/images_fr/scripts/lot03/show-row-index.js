const { mb, carte, reglages, zoneReglages } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/show-row-index.png';
(async () => {
  const card = await carte('Produits (index des lignes)', 'table', { 'source-table': 3, fields: [8, 17, 18, 34, 44, 16, 63].map(i => ['field', i, null]) }, { 'table.row_index': true });
  const { page, fermer } = await reglages(card.id, 'Affichage', { largeur: 1340, hauteur: 600, sansEntete: true });
  await mb.capturer(page, await zoneReglages(page, 1320, 261), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
