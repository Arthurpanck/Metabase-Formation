const { mb, P, tag } = require('./commun.js');
const LOC = P + 'multiple-values.png';
(async () => {
  const q = 'SELECT\n  *\nFROM\n  products\nWHERE\n  category IN ({{category_vars}})';
  const t = tag('category_vars', { 'display-name': 'Category Vars' });
  const card = { dataset_query: { database: 1, type: 'native', native: { query: q, 'template-tags': { category_vars: t } } }, display: 'table', visualization_settings: {},
    parameters: [{ id: t.id, type: 'string/=', target: ['variable', ['template-tag', 'category_vars']], name: 'Category Vars', slug: 'category_vars', isMultiSelect: true }] };
  const { page, fermer } = await mb.ouvrir({ largeur: 1500, hauteur: 900 });
  await page.goto(mb.url('/question?category_vars=Gadget&category_vars=Widget#' + Buffer.from(JSON.stringify(card)).toString('base64'))); await mb.attendre(page, 1200);
  await page.getByTestId('run-button').filter({ visible: true }).first().click().catch(() => {}); await mb.attendre(page, 1500);
  await require('./commun.js').barreVariables(page);
  await page.mouse.move(700, 895); await page.waitForTimeout(500);
  const e = await page.getByTestId('native-query-editor-container').boundingBox();
  await mb.capturer(page, { x: 0, y: e.y, width: 1500, height: 809 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
