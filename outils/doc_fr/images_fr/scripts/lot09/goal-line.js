const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/dashboard-best-practices/goal-line.png';
(async () => {
  const card = await mb.api('POST', '/card', { name: 'Chiffre d’affaires par mois', display: 'line', collection_id: 8,
    visualization_settings: { 'graph.show_goal': true, 'graph.goal_value': 40000, 'graph.goal_label': 'Objectif', 'graph.show_trendline': true },
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]],
      filter: ['between', ['field', 13, null], '2026-01-01', '2027-12-31'], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 1209, hauteur: 730 });
  await page.goto(mb.url(`/question/${card.id}`));
  await mb.attendre(page, 2000);
  await page.getByTestId('viz-settings-button').click();
  await mb.attendre(page, 800);
  await page.getByRole('tab', { name: 'Affichage' }).click().catch(() => page.getByText('Affichage', { exact: true }).click());
  await mb.attendre(page, 800);
  const h = await page.getByTestId('view-footer').boundingBox();
  const top = (await page.getByRole('tab', { name: 'Données' }).boundingBox()).y - 22;
  await mb.capturer(page, { x: 0, y: top, width: 1209, height: h.y + h.height - top }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
