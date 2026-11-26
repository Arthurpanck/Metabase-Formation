const { mb, LOT, carte, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/dashboard.png';
(async () => {
  const cr = ['field', 13, null];
  const ca = await carte('Chiffre d’affaires', { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]], breakout: [['field', 13, { 'temporal-unit': 'week' }]], filter: ['between', cr, '2028-01-01', '2028-12-30'] }, 'smartscalar', { 'scalar.prefix': '$', decimals: 0 });
  const cl = await carte('Total des clients', { 'source-table': 1, aggregation: [['count']], breakout: [['field', 50, { 'temporal-unit': 'month' }]] }, 'smartscalar');
  const vi = await carte('Visiteurs', { 'source-table': 7, aggregation: [['count']], breakout: [['field', 35, { 'temporal-unit': 'week' }]] }, 'area', { 'graph.y_axis.title_text': '', 'graph.x_axis.title_text': '', 'graph.y_axis.labels_enabled': true });
  const pl = await carte('Chiffre d’affaires entreprise par offre', { 'source-table': 8, aggregation: [['sum', ['field', 64, null]]], breakout: [['field', 46, null]] }, 'pie');
  const nr = await carte('Rétention nette du chiffre d’affaires (NRR)', { 'source-table': 8, aggregation: [['avg', ['field', 64, null]]], breakout: [['field', 71, { 'temporal-unit': 'month' }]], filter: ['between', ['field', 71, null], '2027-10-01', '2028-12-31'] }, 'bar', { 'graph.colors': ['#88BF4D'], 'graph.x_axis.title_text': '', 'graph.y_axis.title_text': '' });
  const tr = await carte('Résultats des périodes d’essai', { 'source-table': 6, aggregation: [['count']], breakout: [['field', 31, { 'temporal-unit': 'month' }], ['field', 38, null]], filter: ['between', ['field', 31, null], '2027-10-01', '2028-12-31'] }, 'bar', { 'stackable.stack_type': 'stacked', 'graph.x_axis.title_text': '', 'graph.y_axis.title_text': '' });
  const cu = await carte('Clients', { 'source-table': 1, aggregation: [['count']], breakout: [['field', 30, null]] }, 'row', { 'graph.x_axis.title_text': '', 'graph.y_axis.title_text': '' });
  const eu = await carte('Utilisateurs intégrés', { 'source-table': 6, aggregation: [['count']], filter: ['=', ['field', 43, null], 'Business'] }, 'scalar');
  const d = await tableau('Statistiques de l’entreprise', [
    { card_id: ca.id, row: 0, col: 0, x: 6, y: 3 }, { card_id: cl.id, row: 3, col: 0, x: 6, y: 3 },
    { card_id: vi.id, row: 0, col: 6, x: 16, y: 6 },
    { card_id: pl.id, row: 6, col: 0, x: 6, y: 8 }, { card_id: nr.id, row: 6, col: 6, x: 9, y: 4 }, { card_id: tr.id, row: 6, col: 15, x: 7, y: 4 },
    { card_id: cu.id, row: 10, col: 6, x: 9, y: 4 }, { card_id: eu.id, row: 10, col: 15, x: 7, y: 4 }], [], { width: 'fixed' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 1300 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 3000);
  const h = await page.getByTestId('dashboard-header').boundingBox();
  const n = await page.getByTestId('dashcard').count(); let L = 1e9, R = 0;
  for (let i = 0; i < n; i++) { const q = await page.getByTestId('dashcard').nth(i).boundingBox(); L = Math.min(L, q.x); R = Math.max(R, q.x + q.width); }
  const W = R - L + 54;
  console.log(n, L, R);
  await mb.capturer(page, { x: L - 27, y: h.y, width: W, height: Math.min(1300 - h.y, W * 1594 / 2418) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
