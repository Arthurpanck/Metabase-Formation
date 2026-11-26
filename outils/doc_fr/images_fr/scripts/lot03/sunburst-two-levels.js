const { mb, carte, reglages, zoneReglages, PETS } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/sunburst-two-levels.png';
(async () => {
  const card = await carte('Animaux par type et sous-type', 'pie', PETS,
    { 'pie.dimension': ['Type', 'Subtype'], 'pie.metric': 'Somme de quantité', 'pie.show_labels': true,
      column_settings: { '["name","Somme de quantité"]': { suffix: ' animaux' } } }, 'native');
  const { page, fermer } = await reglages(card.id, 'Données', { largeur: 1120, hauteur: 860, sansEntete: true });
  await mb.capturer(page, await zoneReglages(page, 1030, 680), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
