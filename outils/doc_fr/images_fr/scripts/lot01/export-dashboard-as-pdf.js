const { mb, P, COL, union } = require('./commun.js');
const LOC = P + 'export-dashboard-as-pdf.png';
const vc = (display, text) => ({ virtual_card: { name: null, display, visualization_settings: {}, dataset_query: {}, archived: false }, text });
(async () => {
  const c = await require('./commun.js').carte('Commandes par mois', { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, 'line');
  const pm = [['p1', ['dimension', ['field', 13, null]]], ['p2', ['dimension', ['field', 13, { 'temporal-unit': 'month' }]]], ['p3', ['dimension', ['field', 18, { 'source-field': 14 }]]], ['p4', ['dimension', ['field', 34, { 'source-field': 14 }]]]]
    .map(([parameter_id, target]) => ({ parameter_id, card_id: c.id, target }));
  const d = await mb.api('POST', '/dashboard', { name: 'Analyses e-commerce', collection_id: COL });
  const params = [
    { id: 'p1', name: 'Plage de dates', slug: 'plage', type: 'date/all-options', sectionId: 'date' },
    { id: 'p2', name: 'Regroupement de dates', slug: 'regroupement', type: 'temporal-unit', sectionId: 'temporal-unit' },
    { id: 'p3', name: 'Catégorie de produit', slug: 'categorie', type: 'string/=', sectionId: 'string', default: ['Doohickey', 'Gadget', 'Gizmo', 'Widget'] },
    { id: 'p4', name: 'Fournisseur', slug: 'fournisseur', type: 'string/=', sectionId: 'string' }];
  await mb.api('PUT', `/dashboard/${d.id}`, { width: 'full', parameters: params,
    tabs: [{ id: -1, name: 'Vue d’ensemble' }, { id: -2, name: 'Performance du portefeuille' }, { id: -3, name: 'Analyse du site web' }],
    dashcards: [
      { id: -1, card_id: null, dashboard_tab_id: -1, row: 0, col: 0, size_x: 24, size_y: 1, parameter_mappings: [], visualization_settings: vc('heading', 'Santé globale de l’activité') },
      { id: -2, card_id: null, dashboard_tab_id: -1, row: 1, col: 0, size_x: 24, size_y: 2, parameter_mappings: [], visualization_settings: vc('text', 'Les indicateurs clés *semblent solides* grâce à la croissance régulière du chiffre d’affaires d’un mois sur l’autre, qui suit la hausse du nombre de commandes.') },
      { id: -3, card_id: c.id, dashboard_tab_id: -1, row: 3, col: 0, size_x: 12, size_y: 4, parameter_mappings: pm, visualization_settings: {} },
      { id: -4, card_id: null, dashboard_tab_id: -1, row: 3, col: 12, size_x: 12, size_y: 4, parameter_mappings: [], visualization_settings: vc('text', ' ') },
    ] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1090, hauteur: 700, echelle: 1.5 });
  await page.goto(mb.url(`/dashboard/${d.id}`)); await mb.attendre(page, 1500);
  const btns = await page.getByTestId('dashboard-header').locator('button').evaluateAll(bs => bs.map(b => b.getAttribute('aria-label') + '|' + b.textContent.trim()));
  console.log(btns);
  await page.getByTestId('dashboard-header').getByLabel('Part', { exact: true }).first().click();
  await page.waitForTimeout(800);
  await page.getByRole('menuitem', { name: /PDF/ }).first().hover(); await page.waitForTimeout(400);
  const m = await page.getByRole('menu').boundingBox();
  await mb.capturer(page, { x: 0, y: 52, width: 1090, height: 272 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
