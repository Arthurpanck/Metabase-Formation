const { mb, carte, tableau } = require('./_commun.js');
const LOC = 'cdn.metabase.com/learn/images/faster-dashboards/example-dashboard.png';
(async () => {
  const c1 = await carte('Total dépensé ($)', { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]] }, 'scalar');
  const c2 = await carte('Total des remises', { 'source-table': 2, aggregation: [['sum', ['field', 3, null]]] }, 'scalar');
  const c3 = await carte('Commandes par mois et par catégorie', { 'source-table': 2, aggregation: [['count']],
    breakout: [['field', 13, { 'temporal-unit': 'month' }], ['field', 18, { 'source-field': 14 }]] }, 'line', { 'graph.dimensions': ['CREATED_AT', 'CATEGORY'], 'graph.metrics': ['count'] });
  const c4 = await carte('Informations sur les clients', { 'source-table': 1, fields: [['field', 4, null], ['field', 48, null], ['field', 7, null], ['field', 53, null], ['field', 1, null], ['field', 61, null], ['field', 50, null], ['field', 12, null], ['field', 30, null]] }, 'table');
  const P = [
    { id: 'u1', name: 'ID client', slug: 'id_client', type: 'id', sectionId: 'id' },
    { id: 'n1', name: 'Nom du client', slug: 'nom_client', type: 'string/=', sectionId: 'string' },
    { id: 'd1', name: 'Filtre de date', slug: 'date', type: 'date/all-options', sectionId: 'date' }];
  const m = (id, people) => people ? [{ parameter_id: 'u1', card_id: id, target: ['dimension', ['field', 4, null]] }, { parameter_id: 'n1', card_id: id, target: ['dimension', ['field', 48, null]] }, { parameter_id: 'd1', card_id: id, target: ['dimension', ['field', 50, null]] }]
    : [{ parameter_id: 'u1', card_id: id, target: ['dimension', ['field', 11, null]] }, { parameter_id: 'n1', card_id: id, target: ['dimension', ['field', 48, { 'source-field': 11 }]] }, { parameter_id: 'd1', card_id: id, target: ['dimension', ['field', 13, null]] }];
  const d = await tableau('Exemple de tableau de bord (cache)', [
    { card_id: c1.id, row: 0, col: 0, size_x: 6, size_y: 4, parameter_mappings: m(c1.id) },
    { card_id: c2.id, row: 4, col: 0, size_x: 6, size_y: 4, parameter_mappings: m(c2.id) },
    { card_id: c3.id, row: 0, col: 6, size_x: 18, size_y: 8, parameter_mappings: m(c3.id) },
    { card_id: c4.id, row: 8, col: 0, size_x: 24, size_y: 5, parameter_mappings: m(c4.id, true) }], P);
  await mb.api('PUT', `/dashboard/${d.id}`, { width: 'full' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1514, hauteur: 1000 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 3000); await page.waitForFunction(() => document.querySelectorAll('[data-testid="dashcard"] [class*="Skeleton"], [data-testid="loading-indicator"]').length === 0, null, { timeout: 30000 }).catch(() => {}); await mb.attendre(page, 3000);
  const w = await page.getByTestId('parameter-widget').first().boundingBox();
  const last = await page.locator('[data-testid="dashcard"]').last().boundingBox();
  await mb.capturer(page, { x: w.x - 12, y: w.y - 12, width: last.x + last.width - w.x + 24, height: last.y + last.height - w.y + 24 }, LOC);
  console.log(d.id, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
