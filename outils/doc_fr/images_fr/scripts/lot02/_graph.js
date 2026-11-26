// node _graph.js <cas>  : graphiques (courbes, barres, aires)
const { mb, carte } = require('./_c.js');
const P = 'docs/latest/questions/images/';
const mois = ['field', 13, { 'temporal-unit': 'month' }], cat = ['field', 18, { 'source-field': 14 }], src = ['field', 30, { 'source-field': 11 }];
const nb = { 'source-table': 2, aggregation: [['count']] };
const q = (...b) => Object.assign({}, nb, { breakout: b });
const pile = t => ({ 'stackable.stack_type': t });
const CAS = {
  'area': { nom: 'Commandes par mois et par catégorie', d: 'area', q: q(mois, cat), vs: Object.assign(pile('stacked'), { 'graph.y_axis.title_text': 'Nombre de commandes', 'graph.x_axis.title_text': 'Mois de création' }), L: 1100, H: 680 },
  'bar': { nom: 'Commandes par source et par catégorie', d: 'bar', q: q(src, cat), vs: pile('stacked'), L: 960, H: 640 },
  'row': { nom: 'Commandes par source et par catégorie', d: 'row', q: q(src, cat), vs: pile('stacked'), L: 900, H: 640 },
  'histogram': { nom: 'Commandes par sous-total', d: 'bar', q: q(['field', 10, { binning: { strategy: 'default' } }]), L: 1300, H: 680 },
  'combo-chart': { nom: 'Avis par trimestre', d: 'combo', q: { 'source-table': 4, aggregation: [['aggregation-options', ['count'], { name: 'Total des avis', 'display-name': 'Total des avis' }], ['avg', ['field', 19, null]]], breakout: [['field', 55, { 'temporal-unit': 'quarter' }]] },
    vs: { series_settings: { 'Total des avis': { display: 'line' }, avg: { display: 'bar', axis: 'right' } } }, L: 1300, H: 600 },
  'goal-line': { nom: 'Total des commandes par mois', d: 'line', q: { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]], breakout: [mois] }, vs: { 'graph.show_goal': true, 'graph.goal_value': 50000, 'graph.goal_label': 'Objectif', column_settings: { '["name","sum"]': { number_style: 'currency', currency: 'USD' } } }, onglet: 'Affichage', L: 1300, H: 560 },
  'stacked-100': { nom: 'Commandes par mois et par catégorie', d: 'bar', q: q(mois, cat), vs: pile('normalized'), onglet: 'Affichage', L: 1100, H: 560 },
  'stacked-bar-chart': { nom: 'Commandes par mois et par catégorie', d: 'bar', q: q(mois, cat), vs: pile('stacked'), onglet: 'Affichage', L: 1100, H: 560 },
  'trend-lines': { nom: 'Commandes par mois', d: 'line', q: q(mois), vs: { 'graph.show_trendline': true }, onglet: 'Affichage', L: 1440, H: 860 },
  'line-options': { nom: 'Sous-total par mois et par catégorie', d: 'line', q: { 'source-table': 2, aggregation: [['sum', ['field', 10, null]]], breakout: [mois, cat], filter: ['between', ['field', 13, null], '2025-07-01', '2027-04-30'] }, vs: { series_settings: { Doohickey: { 'line.size': 'L', 'line.marker_enabled': true } } }, onglet: 'Données', serie: 'Doohickey', L: 1300, H: 900, entete: true },
  'series-display-type': { nom: 'Commandes par mois et par catégorie', d: 'line', q: q(mois, cat), vs: { series_settings: { Doohickey: { display: 'bar' }, Gizmo: { display: 'bar' } } }, onglet: 'Données', serie: 'Gadget', L: 1200, H: 760, entete: true },
  'stacked-series': { nom: 'Commandes par mois et par catégorie', d: 'line', q: q(mois, cat), vs: {}, onglet: 'Affichage', bascule: /empiler les séries|séries empilées|séparer/i, L: 1440, H: 860 },
  'stacked-series-mix': { nom: 'Commandes par mois et par catégorie', d: 'line', q: q(mois, cat), vs: { series_settings: { Gadget: { display: 'bar' }, Widget: { display: 'area' } } }, onglet: 'Données', serie: 'Widget', bascule: /empiler les séries|séries empilées|séparer/i, L: 1440, H: 860 },
  'legend': { nom: 'Commandes par année et par catégorie', d: 'bar', q: q(['field', 13, { 'temporal-unit': 'year' }], cat), vs: pile('stacked'), clic: true, L: 760, H: 720 },
};
(async () => {
  const k = process.argv[2], c = CAS[k], LOC = P + k + '.png';
  const card = await carte(c.nom, c.d, c.q, c.vs || {});
  const { page, fermer } = await mb.ouvrir({ largeur: c.L, hauteur: c.H });
  await page.goto(mb.url(`/question/${card.id}`));
  await mb.attendre(page, 2000);
  if (c.bascule) {
    await page.getByTestId('viz-settings-button').click(); await mb.attendre(page, 800);
    await page.getByText('Affichage', { exact: true }).filter({ visible: true }).first().click(); await page.waitForTimeout(600);
    if (process.env.SHOT0) await page.screenshot({ path: process.env.SHOT0 });
    await page.getByText(c.bascule).first().click(); await mb.attendre(page, 1000);
    if (c.onglet !== 'Affichage') { await page.getByText(c.onglet, { exact: true }).filter({ visible: true }).first().click(); await page.waitForTimeout(600); }
  } else if (c.onglet) {
    await page.getByTestId('viz-settings-button').click(); await mb.attendre(page, 800);
    await page.getByText(c.onglet, { exact: true }).filter({ visible: true }).first().click(); await page.waitForTimeout(800);
  }
  if (c.serie) {
    const sb = page.getByTestId('sidebar-left');
    const b = sb.getByTestId(`${c.serie}-settings-button`);
    if (await b.count()) await b.first().click();
    else { const row = sb.getByText(c.serie, { exact: true }).first(); await row.hover(); await row.locator('xpath=ancestor::*[.//button][1]').locator('button').last().click(); }
    await page.waitForTimeout(900);
  }
  if (c.clic) {
    const w = await page.getByText('Widget', { exact: true }).first().boundingBox();
    await page.mouse.click(w.x - 10, w.y + w.height / 2); await mb.attendre(page, 800);
    await page.getByText('Doohickey', { exact: true }).first().click(); await page.waitForTimeout(900);
  } else await page.mouse.move(c.L - 2, c.H - 2);
  await page.waitForTimeout(400);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  const top = await page.getByTestId('qb-header').boundingBox();
  const foot = await page.getByTestId('view-footer').boundingBox();
  const y = c.entete ? top.y : top.y + top.height;
  await mb.capturer(page, { x: 0, y, width: c.L, height: foot.y - y }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
