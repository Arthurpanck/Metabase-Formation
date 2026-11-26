// collection-permissions : tableau de bord dont une question est dans une collection accessible ou non.
// usage : node dash-cards.js plein|partiel
//  plein   -> full-dash-card-access.png (vue admin, toutes les cartes visibles)
//  partiel -> partial-dash-card-access.png (vue d'un utilisateur sans accès à la collection « Collection secrète » : carte verrouillée)
const mb = require('../../mb.js');
const D = 'cdn.metabase.com/learn/images/guide-to-collection-permissions/';
const mode = process.argv[2];
(async () => {
  const items = (await mb.api('GET', '/collection/6/items')).data;
  let secret = (await mb.api('GET', '/collection')).find(x => x.name === 'Collection secrète');
  if (!secret) secret = await mb.api('POST', '/collection', { name: 'Collection secrète', parent_id: 6 });
  let dash = items.find(x => x.model === 'dashboard' && x.name === 'Personnes et produits');
  if (!dash) {
    const q = (query) => ({ database: 1, type: 'query', query });
    const mk = (name, display, query, coll = 6, vs = {}) => mb.api('POST', '/card', { name, display, collection_id: coll, visualization_settings: vs, dataset_query: q(query) });
    const c1 = await mk('Personnes par source, filtrées par État', 'bar', { 'source-table': 1, aggregation: [['count']], breakout: [['field', 30, null]], filter: ['=', ['field', 1, null], 'TX', 'CA', 'NY', 'IL'] });
    const c2 = await mk('Personnes par État, filtrées par source', 'map', { 'source-table': 1, aggregation: [['count']], breakout: [['field', 1, null]], filter: ['!=', ['field', 30, null], 'Twitter'] }, secret.id, { 'map.type': 'region', 'map.region': 'us_states' });
    const c3 = await mk('Personnes par date de création (mois)', 'line', { 'source-table': 1, aggregation: [['count']], breakout: [['field', 50, { 'temporal-unit': 'month' }]], filter: ['=', ['field', 1, null], 'TX', 'CA', 'NY', 'IL'] });
    const c4 = await mk('Produits par note', 'bar', { 'source-table': 3, aggregation: [['count']], breakout: [['field', 16, null]] });
    dash = await mb.api('POST', '/dashboard', { name: 'Personnes et produits', collection_id: 6 });
    await mb.api('PUT', `/dashboard/${dash.id}`, { dashcards: [
      { id: -1, card_id: c1.id, row: 0, col: 0, size_x: 15, size_y: 7, parameter_mappings: [], visualization_settings: {} },
      { id: -2, card_id: c2.id, row: 0, col: 15, size_x: 9, size_y: 5, parameter_mappings: [], visualization_settings: {} },
      { id: -3, card_id: c3.id, row: 5, col: 15, size_x: 9, size_y: 5, parameter_mappings: [], visualization_settings: {} },
      { id: -4, card_id: c4.id, row: 7, col: 0, size_x: 15, size_y: 5, parameter_mappings: [], visualization_settings: {} } ] });
  }
  let sessionId;
  if (mode === 'partiel') {
    const g = await mb.api('GET', '/collection/graph');
    await mb.api('PUT', '/collection/graph', { revision: g.revision, groups: { 1: { [secret.id]: 'none' } } });
    const email = 'lot08.lecteur@example.com', password = 'Lot08-Lecteur-2026!';
    const users = (await mb.api('GET', '/user?query=lot08')).data || [];
    let u = users.find(x => x.email === email);
    if (!u) u = await mb.api('POST', '/user', { first_name: 'Lecteur', last_name: 'Lot08', email, password });
    for (const m of ['qbnewb', 'datasetnewb']) await mb.api('PUT', `/user/${u.id}/modal/${m}`).catch(() => {});
    sessionId = (await (await fetch(mb.BASE + '/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: email, password }) })).json()).id;
  }
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 800, sessionId });
  await page.goto(mb.url(`/dashboard/${dash.id}`)); await mb.attendre(page, 3000);
  const cards = page.locator('[data-testid="dashcard"]');
  const boxes = []; for (const c of await cards.all()) boxes.push(await c.boundingBox());
  const x = Math.min(...boxes.map(b => b.x)) - 16, y = Math.min(...boxes.map(b => b.y)) - 16;
  const r = Math.max(...boxes.map(b => b.x + b.width)) + 16;
  const LOC = D + (mode === 'partiel' ? 'partial-dash-card-access.png' : 'full-dash-card-access.png');
  await mb.capturer(page, { x, y, width: r - x, height: Math.round((r - x) * (mode === 'partiel' ? 887 / 2155 : 908 / 2096)) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
