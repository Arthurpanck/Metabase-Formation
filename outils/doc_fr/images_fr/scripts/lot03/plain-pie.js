const { mb, carte, reglages, zoneReglages } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/plain-pie.png';
(async () => {
  const card = await carte('Animaux par type', 'pie', `SELECT 'Dog' AS "Type", 35 AS "Somme de quantité" UNION ALL SELECT 'Cat', 23 UNION ALL SELECT 'Bird', 14`,
    { 'pie.dimension': ['Type'], 'pie.metric': 'Somme de quantité' }, 'native');
  const { page, fermer } = await reglages(card.id, 'Données', { largeur: 1300, hauteur: 860, sansEntete: true });
  await mb.capturer(page, await zoneReglages(page, 1180, 770), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
