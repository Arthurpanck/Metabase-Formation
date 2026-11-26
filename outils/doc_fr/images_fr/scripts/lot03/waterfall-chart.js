const { mb, carte } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/waterfall-chart.png';
(async () => {
  const v = [['Janvier', 12500], ['Février', -3200], ['Mars', 5800], ['Avril', -1600], ['Mai', 7100], ['Juin', 4200]];
  const sql = v.map(([m, x], i) => i === 0 ? `SELECT 1 AS n, '${m}' AS "Mois", ${x} AS "Variation des ventes"` : `UNION ALL SELECT ${i + 1}, '${m}', ${x}`).join('\n') + '\nORDER BY 1';
  const card = await carte('Variation des ventes par mois', 'waterfall', sql,
    { 'graph.dimensions': ['Mois'], 'graph.metrics': ['Variation des ventes'], 'table.columns': [], 'waterfall.show_total': true }, 'native');
  const { page, fermer } = await mb.ouvrir({ largeur: 700, hauteur: 600 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 1500);
  const b = await page.getByTestId('query-visualization-root').boundingBox(); await mb.capturer(page, { x: b.x, y: b.y, width: b.width, height: Math.min(b.height, b.width * 697 / 1308) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
