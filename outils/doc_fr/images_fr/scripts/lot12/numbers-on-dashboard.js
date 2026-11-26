const { mb, COLL, carte } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/guide-to-charts/numbers-on-dashboard.png';
(async () => {
  const n1 = await carte('Commandes', 'scalar', { 'source-table': 2, aggregation: [['count']] });
  const n2 = await carte('Clients', 'scalar', { 'source-table': 1, aggregation: [['count']] });
  const n3 = await carte('Produits', 'scalar', { 'source-table': 3, aggregation: [['count']] });
  const l = await carte('Commandes par mois', 'line', { 'source-table': 2, aggregation: [['count']],
    breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, { 'graph.show_trendline': true });
  const d = await mb.api('POST', '/dashboard', { name: 'Vue d’ensemble des ventes', collection_id: COLL });
  await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: [
    { id: -1, card_id: n1.id, row: 0, col: 0, size_x: 6, size_y: 3, parameter_mappings: [], visualization_settings: {} },
    { id: -2, card_id: n2.id, row: 3, col: 0, size_x: 6, size_y: 3, parameter_mappings: [], visualization_settings: {} },
    { id: -3, card_id: n3.id, row: 6, col: 0, size_x: 6, size_y: 3, parameter_mappings: [], visualization_settings: {} },
    { id: -4, card_id: l.id, row: 0, col: 6, size_x: 18, size_y: 9, parameter_mappings: [], visualization_settings: {} } ] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1600, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`)); await mb.attendre(page, 2500);
  const cartes = page.locator('[data-testid="dashcard"]');
  const bs = []; for (let i = 0; i < await cartes.count(); i++) bs.push(await cartes.nth(i).boundingBox());
  const x0 = Math.min(...bs.map(b => b.x)), y0 = Math.min(...bs.map(b => b.y));
  const x1 = Math.max(...bs.map(b => b.x + b.width)), y1 = Math.max(...bs.map(b => b.y + b.height));
  await mb.capturer(page, { x: x0 - 12, y: y0 - 12, width: x1 - x0 + 24, height: y1 - y0 + 24 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
