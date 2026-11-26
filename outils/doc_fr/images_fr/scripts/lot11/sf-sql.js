// filters (SQL) : éditeur SQL. node sf-sql.js <ddf|created|sansvar> [x]
const mb = require('../../mb.js');
const D = 'cdn.metabase.com/learn/images/adding-filters-to-dashboards-with-sql-questions/';
const enc = o => Buffer.from(JSON.stringify(o)).toString('base64');
const sqlMois = w => `SELECT DATE(CREATED_AT, 'start of month') AS "Created",\n       COUNT(*) AS "Number of orders"\nFROM orders\n${w}GROUP BY "Created"\nORDER BY "Created" ASC`;
const M = {
  ddf: { loc: 'dropdown-field-filter.png', l: 1155, h: 960, display: 'table', sql: 'SELECT\n  *\nFROM\n  products\nWHERE {{category}}',
    tags: { category: { id: '5f0c0a1e-2222-4000-8000-000000000018', name: 'category', 'display-name': 'Category', type: 'dimension', dimension: ['field', 18, null], 'widget-type': 'string/=' } } },
  created: { loc: 'field-filter-created-at.png', l: 1130, h: 800, display: 'line', sql: sqlMois('WHERE {{created_at}}\n'),
    tags: { created_at: { id: '5f0c0a1e-1111-4000-8000-000000000013', name: 'created_at', 'display-name': 'Created At', type: 'dimension', dimension: ['field', 13, null], 'widget-type': 'date/month-year' } } },
  sansvar: { loc: 'question-without-variable.png', l: 1233, h: 760, display: 'line', sql: sqlMois(''), tags: {} },
};
(async () => {
  const [mode, x] = process.argv.slice(2); const m = M[mode];
  const { page, fermer } = await mb.ouvrir({ largeur: m.l, hauteur: m.h });
  await page.goto(mb.url('/question#' + enc({ dataset_query: { database: 1, type: 'native', native: { query: m.sql, 'template-tags': m.tags } }, display: m.display, visualization_settings: {} })));
  await mb.attendre(page, 1500);
  await page.locator('.cm-content').first().click(); await page.keyboard.press('Control+Enter'); await mb.attendre(page, 2000);
  if (mode !== 'sansvar' && !(await page.getByText('Type de variable').first().isVisible())) {
    await page.locator('[aria-label="variable icon"], [aria-label="variables icon"]').first().click({ timeout: 5000 }).catch(async () => {
      console.log(await page.evaluate(() => [...document.querySelectorAll('[aria-label*=icon]')].map(e => e.getAttribute('aria-label')).join(' | ')));
    });
    await page.waitForTimeout(800);
  }
  if (mode === 'sansvar') { await page.getByRole('button', { name: 'Visualisation' }).first().click(); await page.waitForTimeout(1000); }
  await page.mouse.move(2, m.h - 5); await page.waitForTimeout(300);
  if (x) { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  const y = mode === 'sansvar' ? 120 : (await page.getByText('Sample Database', { exact: true }).first().boundingBox()).y - 18;
  await mb.capturer(page, { x: 0, y, width: m.l, height: m.h - y }, D + m.loc);
  console.log(mb.comparer(D + m.loc)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
