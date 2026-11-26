const { mb, P, tag, barreVariables } = require('./commun.js');
const LOC = P + 'filter-and-parameter.png';
(async () => {
  const q = 'SELECT\n  COUNT(*) AS "Orders",\n  {{group_by_param}} AS "Created At"\nFROM\n  orders\nWHERE\n  {{created_at_filter}}\nGROUP BY\n  {{group_by_param}}';
  const a = tag('created_at_filter', { 'display-name': 'Created At Filter', type: 'dimension', dimension: ['field', 13, null], 'widget-type': 'date/month-year' });
  const b = tag('group_by_param', { 'display-name': 'Group By Param', type: 'temporal-unit', dimension: ['field', 13, null] });
  const card = { dataset_query: { database: 1, type: 'native', native: { query: q, 'template-tags': { created_at_filter: a, group_by_param: b } } }, display: 'table', visualization_settings: {},
    parameters: [{ id: a.id, type: 'date/month-year', target: ['dimension', ['template-tag', 'created_at_filter']], name: 'Created At Filter', slug: 'created_at_filter' },
      { id: b.id, type: 'temporal-unit', target: ['dimension', ['template-tag', 'group_by_param']], name: 'Group By Param', slug: 'group_by_param' }] };
  const { page, fermer } = await mb.ouvrir({ largeur: 1502, hauteur: 980 });
  await page.goto(mb.url('/question?group_by_param=month#' + Buffer.from(JSON.stringify(card)).toString('base64'))); await mb.attendre(page, 1200);
  await page.getByTestId('run-button').filter({ visible: true }).first().click().catch(() => {}); await mb.attendre(page, 1500);
  await barreVariables(page);
  await page.mouse.move(700, 975); await page.waitForTimeout(500);
  const e = await page.getByTestId('native-query-editor-container').boundingBox();
  await mb.capturer(page, { x: 0, y: e.y, width: 1502, height: Math.min(889, 980 - e.y) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
