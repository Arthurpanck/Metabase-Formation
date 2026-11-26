const { mb, carte, reglages, zoneReglages } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/chart-formatting-options.png';
(async () => {
  const card = await carte('Avis, prix moyen et note moyenne par mois', 'combo', { 'source-table': 4,
    aggregation: [['count'], ['avg', ['field', 44, { 'source-field': 65 }]], ['avg', ['field', 19, null]]],
    filter: ['>=', ['field', 55, null], '2026-01-01'], breakout: [['field', 55, { 'temporal-unit': 'month' }]] },
    { 'graph.dimensions': ['CREATED_AT'], 'graph.metrics': ['count', 'avg', 'avg_2'],
      series_settings: { count: { display: 'bar', title: 'Avis' }, avg: { display: 'line', title: 'Prix moyen' }, avg_2: { display: 'line', title: 'Note moyenne' } } });
  const { page, fermer } = await reglages(card.id, 'Données', { largeur: 1240, hauteur: 600, sansEntete: true });
  await page.getByTestId('chartsettings-sidebar').locator('.Icon-ellipsis').nth(1).click(); await page.waitForTimeout(900);
  await mb.capturer(page, await zoneReglages(page, 1211, 528), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
