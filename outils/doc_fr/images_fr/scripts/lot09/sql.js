// Questions SQL avec filtres de champ {{TITLE}} et {{ID}}. usage: node sql.js <native|doohickey>
const mb = require('../../mb.js');
const B = 'cdn.metabase.com/learn/images/custom-destinations-choose-what-happens-when-people-click-on-charts-in-your-dashboard/';
const mode = process.argv[2];
(async () => {
  const sql = mode === 'native' ? 'select CATEGORY\nfrom PRODUCTS\nwhere\n    {{TITLE}} and\n    {{ID}}' : "select concat('Category is ', CATEGORY)\nfrom PRODUCTS\nwhere\n    {{TITLE}} and\n    {{ID}}";
  const tags = {
    TITLE: { id: 'a1b2c3d4-0000-4000-8000-000000000001', name: 'TITLE', 'display-name': 'Title', type: 'dimension', dimension: ['field', 17, null], 'widget-type': 'string/=' },
    ID: { id: 'a1b2c3d4-0000-4000-8000-000000000002', name: 'ID', 'display-name': 'ID', type: 'dimension', dimension: ['field', 8, null], 'widget-type': 'id' } };
  const card = await mb.api('POST', '/card', { name: mode === 'native' ? 'Catégorie du produit (brouillon)' : 'Catégorie du produit', display: 'scalar', collection_id: 8, visualization_settings: {},
    dataset_query: { database: 1, type: 'native', native: { query: sql, 'template-tags': tags } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 1512, hauteur: 766 });
  await page.goto(mb.url(`/question/${card.id}?ID=${mode === 'native' ? 34 : 33}`));
  await mb.attendre(page, 2500);
  await page.locator('[aria-label="expand icon"]').click(); await mb.attendre(page, 1500);   // ouvre l'éditeur SQL (et la référence des données)
  if (mode === 'native') {
    await page.locator('[aria-label="variable icon"]').first().click(); await mb.attendre(page, 1000);   // barre latérale des variables
    await page.getByTestId('sidebar-right').getByText('ID', { exact: true }).first().click().catch(() => {});
    await mb.attendre(page, 800);
  } else {
    await page.getByTestId('sidebar-right').locator('[aria-label="close icon"]').first().click(); await mb.attendre(page, 800);
  }
  await page.waitForTimeout(500);
  const LOC = B + (mode === 'native' ? 'native-query-editor.png' : 'category-is-doohickey.png');
  await mb.capturer(page, { x: 0, y: 48, width: 1512, height: 718 }, LOC);
  console.log(card.id, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
