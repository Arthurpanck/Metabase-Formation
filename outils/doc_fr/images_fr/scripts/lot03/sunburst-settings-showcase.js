const { mb, carte, reglages, zoneReglages } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/sunburst-settings-showcase.png';
(async () => {
  const card = await carte('Somme de Total par 3 regroupements (affichage)', 'pie', { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]],
    filter: ['and', ['=', ['field', 30, { 'source-field': 11 }], 'Affiliate', 'Organic', 'Search'], ['between', ['field', 13, { 'temporal-unit': 'year' }], '2025-01-01', '2027-12-31']],
    breakout: [['field', 13, { 'temporal-unit': 'year' }], ['field', 18, { 'source-field': 14 }], ['field', 30, { 'source-field': 11 }]] },
    { 'pie.show_labels': false, 'pie.show_legend': false, 'pie.show_total': false, 'pie.percent_visibility': 'inside', 'pie.decimal_places': 4, 'pie.slice_threshold': 1 });
  const { page, fermer } = await reglages(card.id, 'Affichage', { largeur: 1300, hauteur: 760, sansEntete: true });
  await mb.capturer(page, await zoneReglages(page, 1220, 625), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
