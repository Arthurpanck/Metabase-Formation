const { mb, carte, tableau } = require('./_commun.js');
const LOC = 'cdn.metabase.com/learn/images/scaling-metabase/example-dashboard.png';
(async () => {
  const c1 = await carte('Nombre total de transactions', { 'source-table': 2, aggregation: [['count']] }, 'scalar');
  const c2 = await carte('Croissance du chiffre d’affaires', { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]], breakout: [['field', 13, { 'temporal-unit': 'year' }]] }, 'smartscalar');
  const c3 = await carte('Croissance du chiffre d’affaires', { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]], breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, 'smartscalar');
  const c4 = await carte('Ventes par mois', { 'source-table': 2, aggregation: [['sum', ['field', 5, null]], ['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, 'line',
    { 'graph.dimensions': ['CREATED_AT'], 'graph.metrics': ['sum', 'count'],
      series_settings: { sum: { title: 'Chiffre d’affaires total', axis: 'left' }, count: { title: 'Nombre de commandes', axis: 'right' } } });
  const P = [
    { id: 'd1', name: 'Created At', slug: 'created_at', type: 'date/single', sectionId: 'date', default: '2029-01-01' },
    { id: 'c1', name: 'Catégorie', slug: 'categorie', type: 'string/=', sectionId: 'string' },
    { id: 't1', name: 'Titre', slug: 'titre', type: 'string/=', sectionId: 'string' }];
  const m = id => [{ parameter_id: 'd1', card_id: id, target: ['dimension', ['field', 13, null]] },
    { parameter_id: 'c1', card_id: id, target: ['dimension', ['field', 18, { 'source-field': 14 }]] },
    { parameter_id: 't1', card_id: id, target: ['dimension', ['field', 17, { 'source-field': 14 }]] }];
  const d = await tableau('Exemple de tableau de bord', [
    { card_id: null, row: 0, col: 0, size_x: 24, size_y: 1, vs: { virtual_card: { name: null, display: 'heading', visualization_settings: {}, dataset_query: {}, archived: false }, text: 'Vue d’ensemble' } },
    { card_id: c1.id, row: 1, col: 0, size_x: 8, size_y: 3, parameter_mappings: m(c1.id) },
    { card_id: c2.id, row: 1, col: 8, size_x: 8, size_y: 3, parameter_mappings: m(c2.id) },
    { card_id: c3.id, row: 1, col: 16, size_x: 8, size_y: 3, parameter_mappings: m(c3.id) },
    { card_id: c4.id, row: 4, col: 0, size_x: 24, size_y: 6, parameter_mappings: m(c4.id) }], P);
  // la date « avant » : type date/single affiche « Le » ; on utilise date/all-options avec valeur « ~2029-01-01 »
  const dd = await mb.api('GET', `/dashboard/${d.id}`);
  dd.parameters[0].type = 'date/all-options'; dd.parameters[0].default = '~2029-01-01';
  await mb.api('PUT', `/dashboard/${d.id}`, { parameters: dd.parameters });
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 3000); await page.waitForFunction(() => document.querySelectorAll('[data-testid="dashcard"] [class*="Skeleton"], [data-testid="loading-indicator"]').length === 0, null, { timeout: 30000 }).catch(() => {}); await mb.attendre(page, 3000);
  if (process.argv[2]) await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/dbg.png' });
  const w = await page.getByTestId('parameter-widget').first().boundingBox();
  const last = await page.locator('[data-testid="dashcard"]').last().boundingBox();
  await mb.capturer(page, { x: w.x - 12, y: w.y - 12, width: last.x + last.width - w.x + 24, height: last.y + last.height - w.y + 24 }, LOC);
  console.log(d.id, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
