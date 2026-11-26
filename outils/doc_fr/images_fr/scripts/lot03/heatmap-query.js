const { carte, notebook } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/heatmap-query.png';
(async () => {
  const card = await carte('Événements par jour et heure', 'pivot', { 'source-table': 7, aggregation: [['count']],
    breakout: [['field', 35, { 'temporal-unit': 'day-of-week' }], ['field', 35, { 'temporal-unit': 'hour-of-day' }]] });
  await notebook(card.id, 'docs/latest/questions/images/heatmap-query.png', { largeur: 1340, haut: 16, hauteurFixe: 300 });
})().catch(e => { console.error(e); process.exit(1); });
