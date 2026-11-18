// Capture (DPR 2) du graphique en barres empilées FR pour la carte titre : node capture_intro.js sortie.png [base]
// Orders, Somme de Subtotal par trimestre et Product → Category, T1-T3 2026 (= T1-T3 2023 de l'original, base décalée de +3 ans).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [out, base = 'http://localhost:3000'] = process.argv.slice(2);
const sid = fs.readFileSync(path.join(__dirname, '../../outils/metabase/session.txt'), 'utf8').trim();
const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 2,
  filter: ['between', ['field', 13, null], '2026-01-01', '2026-09-30'],
  aggregation: [['sum', ['field', 10, null]]],
  breakout: [['field', 13, { 'temporal-unit': 'quarter' }], ['field', 18, { 'source-field': 14 }]] } },
  display: 'bar', displayIsLocked: true, visualization_settings: { 'graph.dimensions': ['CREATED_AT', 'CATEGORY'], 'graph.metrics': ['sum'], 'stackable.stack_type': 'stacked', 'graph.show_values': true,
    'graph.y_axis.title_text': 'Somme', 'graph.x_axis.title_text': 'Trimestre' } };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 640, height: 820 }, deviceScaleFactor: 2, locale: 'fr-FR' });
  await ctx.addCookies([{ name: 'metabase.SESSION', value: sid, url: base }]);
  const p = await ctx.newPage();
  await p.goto(base + '/question#' + Buffer.from(JSON.stringify(q)).toString('base64'));
  await p.getByText('Doohickey').first().waitFor({ timeout: 30000 });
  await p.waitForTimeout(2500);
  const viz = p.getByTestId('query-visualization-root');
  const bb = await viz.boundingBox(); console.log(JSON.stringify(bb)); await p.screenshot({ path: out, clip: bb });
  await b.close(); console.log(out);
})();
