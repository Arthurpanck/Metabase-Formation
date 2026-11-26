const { mb, carte, reglages, zoneReglages, PIVOT_QF } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/pivot-conditional-formatting.png';
(async () => {
  const card = await carte('Tableau croisé avec mise en forme conditionnelle', 'pivot', PIVOT_QF,
    { 'pivot_table.column_split': { rows: ['SOURCE', 'PLAN'], columns: ['CREATED_AT'], values: ['sum', 'count'] },
      'pivot_table.column_widths': { leftHeaderWidths: [120, 90], totalLeftHeaderWidths: 210, valueHeaderWidths: { 0: 120, 1: 75, 2: 120, 3: 75, 4: 120, 5: 75 } },
      'table.column_formatting': [
        { columns: ['count'], type: 'single', operator: '<', value: 50, color: '#509EE3', highlight_row: false },
        { columns: ['sum'], type: 'range', colors: ['#ED6E6E', 'white', '#84BB4C'], min_type: null, max_type: null, min_value: 0, max_value: 100, operator: '=', value: '', color: '#509EE3', highlight_row: false }] });
  const { page, fermer } = await reglages(card.id, 'Mise en forme conditionnelle', { largeur: 1340, hauteur: 600, sansEntete: true });
  await mb.capturer(page, await zoneReglages(page, 1277, 544), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
