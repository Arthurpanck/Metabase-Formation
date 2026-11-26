const { mb, carte, reglages, zoneReglages } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/pivot-table-as-heatmap.png';
(async () => {
  const card = await carte('Événements par heure et jour (carte de chaleur)', 'pivot', { 'source-table': 7, aggregation: [['count']],
    breakout: [['field', 35, { 'temporal-unit': 'hour-of-day' }], ['field', 35, { 'temporal-unit': 'day-of-week' }]] },
    { 'pivot_table.column_split': { rows: ['TIMESTAMP'], columns: ['TIMESTAMP_2'], values: ['count'] }, 'table.column_formatting': [{ columns: ['count'], type: 'range', colors: ['white', '#7172AD'], min_type: null, max_type: null, min_value: 0, max_value: 100, operator: '=', value: '', color: '#509EE3', highlight_row: false }] });
  const { page, fermer } = await reglages(card.id, null, { largeur: 1480, hauteur: 900, sansEntete: true });
  await page.getByRole('tab', { name: 'Mise en forme conditionnelle' }).click(); await page.waitForTimeout(700);
  await page.getByTestId('chartsettings-sidebar').getByText('Nombre', { exact: true }).first().click(); await page.waitForTimeout(800);
  await mb.capturer(page, await zoneReglages(page, 1470, 800), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
