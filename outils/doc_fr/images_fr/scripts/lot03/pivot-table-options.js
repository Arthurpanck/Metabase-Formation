const { mb, carte, reglages, zoneReglages, PIVOT_QF } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/pivot-table-options.png';
(async () => {
  const card = await carte('Tableau croisé : sièges par source et formule', 'pivot', PIVOT_QF,
    { 'pivot_table.column_split': { rows: ['SOURCE', 'PLAN'], columns: ['CREATED_AT'], values: ['sum', 'count'] } });
  require('fs').writeFileSync(__dirname + '/.pivot_id', String(card.id));
  const { page, fermer } = await reglages(card.id, null, { largeur: 1420, hauteur: 720, sansEntete: true });
  await mb.capturer(page, await zoneReglages(page, 1325, 657), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
