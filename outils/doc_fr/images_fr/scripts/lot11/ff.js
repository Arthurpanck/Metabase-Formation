// field-filters : écrans éditeur SQL + barre Variables pour les filtres de champ. node ff.js <mode> [x]
const mb = require('../../mb.js');
const D = 'cdn.metabase.com/learn/images/field-filters-create-smart-filter-widgets-for-sql-questions/';
const enc = o => Buffer.from(JSON.stringify(o)).toString('base64');
const TAG = (name, champ, widget, label) => ({ [name]: { id: 'f1f1f1f1-0000-4000-8000-00000000000' + champ % 10, name, 'display-name': label, type: 'dimension', dimension: ['field', champ, null], 'widget-type': widget } });
const MODES = {
  dropdown: { loc: 'field-filter-dropdown.png', echelle: 1, l: 1174, h: 877, sql: 'SELECT *\nFROM orders\nLEFT JOIN products\nON orders.product_id = products.id\nWHERE {{category}}', tags: TAG('category', 18, 'string/=', 'Category') },
  selection: { loc: 'field-filter-selection.png', echelle: 2, l: 1129, h: 900, hc: 589, sql: 'SELECT *\nFROM orders\nWHERE {{created_at}}\n', tags: TAG('created_at', 13, 'date/all-options', 'Created at') },
  widgettype: { loc: 'filter-widget-type.png', echelle: 1, l: 1075, h: 1000, hc: 840, sql: 'SELECT *\nFROM orders\nWHERE {{created_at}}', tags: TAG('created_at', 13, 'date/all-options', 'Created at') },
  mois: { loc: 'month-and-year.png', echelle: 1, l: 1073, h: 560, hc: 406, sql: 'SELECT *\nFROM orders\nWHERE {{created_at}}', tags: TAG('created_at', 13, 'date/month-year', 'Created at') },
  relative: { loc: 'relative-date.png', echelle: 1, l: 1077, h: 560, hc: 400, sql: 'SELECT *\nFROM orders\nWHERE {{created_at}}', tags: TAG('created_at', 13, 'date/relative', 'Created at') },
};
(async () => {
  const [mode, x] = process.argv.slice(2); const M = MODES[mode];
  const { page, fermer } = await mb.ouvrir({ largeur: M.l, hauteur: M.h, echelle: M.echelle });
  const dq = { database: 1, type: 'native', native: { query: M.sql, 'template-tags': M.tags } };
  await page.goto(mb.url('/question#' + enc({ dataset_query: dq, display: 'table', visualization_settings: {} })));
  await mb.attendre(page, 1500);
  if (!(await page.getByText('Type de variable').first().isVisible())) await page.getByLabel('Variables', { exact: true }).or(page.getByRole('button', { name: /Variables/ })).first().click({ timeout: 4000 }).catch(e => console.log('variables ?'));
  await page.waitForTimeout(800);
  const side = () => page.getByTestId('sidebar-right').or(page.locator('aside')).first();
  if (mode === 'dropdown') {
    await page.locator('.cm-content').first().click(); await page.keyboard.press('Control+Enter'); await mb.attendre(page, 1500);
    await page.getByTestId('parameter-value-widget-target').or(page.getByText('Category', { exact: true }).first()).first().click(); await page.waitForTimeout(800);
  }
  if (mode === 'selection') { await page.locator('.cm-content').first().click(); await page.keyboard.press('Control+Enter'); await mb.attendre(page, 1500); }
  if (mode === 'selection') await page.locator('input[value="Filtre de champ"]').first().click();
  if (mode === 'widgettype') await page.locator('input[value="Toutes les options"]').first().click({ timeout: 5000 }).catch(e => console.log('widget ?'));
  if (mode === 'mois' || mode === 'relative') await page.getByTestId('parameter-value-widget-target').first().click();
  await page.waitForTimeout(800);
  if (x) { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  const haut = mode === 'dropdown' ? 52 : (await page.getByText('Sample Database', { exact: true }).first().boundingBox()).y - 18;
  await mb.capturer(page, { x: 0, y: haut, width: M.l, height: M.hc || (M.h - haut) }, D + M.loc);
  console.log(mb.comparer(D + M.loc)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
