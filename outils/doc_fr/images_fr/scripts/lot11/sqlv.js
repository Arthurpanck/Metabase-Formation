// sql-variables & co : éditeur SQL ad hoc + barre Variables. node sqlv.js <mode> [x]
const mb = require('../../mb.js');
const D = 'cdn.metabase.com/learn/images/create-filter-widgets-for-charts-using-sql-variables/';
const enc = o => Buffer.from(JSON.stringify(o)).toString('base64');
let n = 0; const T = (name, type, label, extra = {}) => ({ [name]: { id: `0a0b0c0d-0000-4000-8000-00000000000${++n}`, name, 'display-name': label, type, ...extra } });
const MODES = {
  datepicker: { loc: 'basic-date-picker.png', e: 2, l: 1360, h: 800, hc: 700, run: true,
    sql: 'SELECT *\nFROM orders\n[[WHERE created_at BETWEEN {{start_date}} AND {{end_date}}]]',
    tags: { ...T('start_date', 'date', 'Date de début', { default: '2025-09-04' }), ...T('end_date', 'date', 'Date de fin', { default: '2026-09-04' }) }, widget: 1 },
  textfilter: { loc: 'basic-text-filter.png', e: 1, l: 1076, h: 900, hc: 477, run: true,
    sql: "SELECT *\nFROM products\n[[WHERE UPPER(title) LIKE UPPER(CONCAT('%', {{search_term}},'%'))]]\n",
    tags: T('search_term', 'text', 'Titre du produit contient'), typeSelect: 'Texte' },
  multiple: { loc: 'multiple-widgets.png', e: 1, l: 1194, h: 1196, hc: 1144, run: true, top: 'titre',
    sql: 'SELECT *\nFROM orders\nWHERE subtotal BETWEEN {{subtotal_min}} AND {{subtotal_max}}',
    tags: { ...T('subtotal_min', 'number', 'Subtotal Min', { required: true, default: 50 }), ...T('subtotal_max', 'number', 'Subtotal Max', { required: true, default: 100 }) } },
  subtotal: { loc: 'subtotal-var.png', e: 1, l: 1193, h: 760, hc: 599, run: true,
    sql: 'SELECT *\nFROM orders\nWHERE subtotal > {{subtotal_var}}', tags: T('subtotal_var', 'number', 'Subtotal', { required: true, default: 0 }) },
  textwidget: { loc: 'text-filter-widget.png', e: 1, l: 1198, h: 760, hc: 705, run: true,
    sql: "SELECT *\nFROM products\n[[WHERE UPPER(title) LIKE UPPER(CONCAT('%', {{search_term}},'%'))]]",
    tags: T('search_term', 'text', 'Titre du produit contient', { default: 'computer' }) },
  vartypes: { loc: 'variable-types.png', e: 1, l: 1173, h: 900, hc: 567, run: true,
    sql: 'SELECT *\nFROM orders\nWHERE created_at < {{date}}', tags: T('date', 'date', 'Date', { default: '2025-09-04' }), typeSelect: 'Date' },
};
(async () => {
  const [mode, x] = process.argv.slice(2); const M = MODES[mode];
  const { page, fermer } = await mb.ouvrir({ largeur: M.l, hauteur: M.h, echelle: M.e });
  await page.goto(mb.url('/question#' + enc({ dataset_query: { database: 1, type: 'native', native: { query: M.sql, 'template-tags': M.tags } }, display: 'table', visualization_settings: {} })));
  await mb.attendre(page, 1500);
  if (M.run) { await page.locator('.cm-content').first().click(); await page.keyboard.press('Control+Enter'); await mb.attendre(page, 1500); }
  if (!(await page.getByText('Type de variable').first().isVisible())) { await page.locator('[aria-label="variable icon"]').first().click().catch(() => console.log('variables ?')); await page.waitForTimeout(800); }
  if (M.typeSelect) { await page.locator(`input[value="${M.typeSelect}"]`).first().click(); await page.waitForTimeout(700); }
  if (M.widget !== undefined) { await page.getByTestId('parameter-value-widget-target').nth(M.widget).click(); await page.waitForTimeout(800); }
  await page.mouse.move(2, M.h - 3); await page.waitForTimeout(300);
  if (x) { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  const y = M.top === 'titre' ? 64 : (await page.getByText('Sample Database', { exact: true }).first().boundingBox()).y - 18;
  await mb.capturer(page, { x: 0, y, width: M.l, height: Math.min(M.hc, M.h - y) }, D + M.loc);
  console.log(mb.comparer(D + M.loc)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
