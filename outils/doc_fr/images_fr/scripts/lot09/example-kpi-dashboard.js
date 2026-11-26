// Tableau de bord de KPI (bonnes pratiques) : 6 cartes avec lignes d'objectif, filtre de date + catégorie
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/dashboard-best-practices/example-kpi-dashboard.png';
const sem = f => [['field', f, { 'temporal-unit': 'week' }]];
const ligne = (name, table, agg, f, goal, couleur, extra = {}) => mb.api('POST', '/card', { name, display: 'line', collection_id: 8,
  visualization_settings: { 'graph.show_goal': true, 'graph.goal_value': goal, 'graph.goal_label': 'Objectif', 'graph.show_trendline': true, 'series_settings': {}, ...extra },
  dataset_query: { database: 1, type: 'query', query: { 'source-table': table, aggregation: [agg], breakout: sem(f) } } });
(async () => {
  const c1 = await ligne('Chiffre d’affaires par semaine', 2, ['sum', ['field', 5, null]], 13, 14000);
  const c2 = await ligne('Comptes clients créés par semaine', 1, ['count'], 50, 20);
  const c3 = await ligne('Note moyenne des produits par semaine', 4, ['avg', ['field', 19, null]], 55, 3.5);
  const c4 = await ligne('Commandes par semaine', 2, ['count'], 13, 140);
  const c5 = await ligne('Clients distincts ayant commandé par semaine', 2, ['distinct', ['field', 11, null]], 13, 140);
  const c6 = await mb.api('POST', '/card', { name: 'Commandes par catégorie de produit', display: 'bar', collection_id: 8, visualization_settings: {},
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 18, { 'source-field': 14 }]] } } });
  const d = await mb.api('POST', '/dashboard', { name: 'Tableau de bord des KPI', collection_id: 8 });
  const dateCible = { 1: 13, 2: 50, 3: 55, 4: 13, 5: 13, 6: 13 };
  const cartes = [c1, c2, c3, c4, c5, c6];
  const pos = [[0, 0, 11], [0, 11, 7], [0, 18, 6], [5, 0, 11], [5, 11, 7], [5, 18, 6]];
  const dashcards = cartes.map((c, i) => ({ id: -1 - i, card_id: c.id, row: pos[i][0], col: pos[i][1], size_x: pos[i][2], size_y: 5, visualization_settings: {},
    parameter_mappings: [{ parameter_id: 'date01', card_id: c.id, target: ['dimension', ['field', dateCible[i + 1], null], { 'stage-number': 0 }] },
      ...([0, 3, 4, 5].includes(i) ? [{ parameter_id: 'cat01', card_id: c.id, target: ['dimension', ['field', 18, { 'source-field': 14 }], { 'stage-number': 0 }] }] : [])] }));
  await mb.api('PUT', `/dashboard/${d.id}`, { width: 'full', dashcards, parameters: [
    { id: 'date01', name: 'Filtre de date', slug: 'filtre_de_date', type: 'date/all-options', sectionId: 'date', default: '2027-09-05~2027-12-01' },
    { id: 'cat01', name: 'Category', slug: 'category', type: 'string/=', sectionId: 'string' }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1556, hauteur: 1000 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 4000);
  const f = await page.getByTestId('dashboard-parameters-widget-container').boundingBox();
  const der = await page.getByTestId('dashcard').filter({ hasText: 'Commandes par catégorie de produit' }).first().boundingBox();
  await mb.capturer(page, { x: 0, y: f.y - 8, width: 1556, height: der.y + der.height + 12 - (f.y - 8) }, LOC);
  console.log(d.id, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
