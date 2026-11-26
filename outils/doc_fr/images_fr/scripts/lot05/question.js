const { mb, adhoc } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/question.png';
(async () => {
  const q = { 'source-table': 2, joins: [{ alias: 'Products', 'source-table': 3, condition: ['=', ['field', 14, null], ['field', 8, { 'join-alias': 'Products' }]], fields: 'none' }],
    filter: ['between', ['field', 13, null], '2026-01-01', '2028-12-31'], aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'quarter' }], ['field', 18, { 'join-alias': 'Products' }]]};
  const vs = { 'graph.show_goal': true, 'graph.goal_value': 500, 'graph.dimensions': ['CREATED_AT', 'CATEGORY'], 'graph.metrics': ['count'],
    series_settings: { Doohickey: { color: '#7172AD', display: 'area', 'line.interpolate': 'cardinal', show_series_values: true, 'line.marker_enabled': true },
      Gadget: { show_series_values: false, color: '#A989C5', display: 'line', 'line.marker_enabled': true }, Gizmo: { show_series_values: false, color: '#A7D3D3', display: 'line', 'line.marker_enabled': true }, Widget: { show_series_values: false, color: '#509EE3', display: 'line', 'line.marker_enabled': true } },
    'graph.show_values': true, 'graph.x_axis.title_text': '', 'graph.x_axis.labels_enabled': false, 'graph.y_axis.labels_enabled': false };
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 820 });
  await page.goto(adhoc(q, 'line', vs));
  await mb.attendre(page, 2000);
  await mb.capturer(page, page.getByTestId('visualization-root'), LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
