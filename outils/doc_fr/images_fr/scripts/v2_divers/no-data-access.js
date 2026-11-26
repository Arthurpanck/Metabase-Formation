// 3004 (instance à moi seul) : « Tous les utilisateurs » sans droit de requête sur la Sample Database ;
// un utilisateur ordinaire ouvre une question enregistrée dans une collection accessible.
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/guide-to-collection-permissions/no-data-access.png';
(async () => {
  const g = await mb.api('GET', '/permissions/graph');
  g.groups['1']['1'] = { ...(g.groups['1']['1'] || {}), 'view-data': 'unrestricted', 'create-queries': 'no' };
  await mb.api('PUT', '/permissions/graph', { revision: g.revision, groups: { '1': g.groups['1'] } });
  const cols = await mb.api('GET', '/collection');
  let col = cols.find(c => c.name === 'Marketing Californie') || await mb.api('POST', '/collection', { name: 'Marketing Californie', parent_id: null });
  const cartes = await mb.api('GET', `/collection/${col.id}/items?models=card`);
  let card = cartes.data.find(c => c.name === 'Commandes par mois');
  if (!card) card = await mb.api('POST', '/card', { name: 'Commandes par mois', display: 'line', collection_id: col.id,
    visualization_settings: { 'graph.dimensions': ['CREATED_AT'], 'graph.metrics': ['count'] },
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } } });
  const users = await mb.api('GET', '/user');
  if (!users.data.find(u => u.email === 'claire.martin@example.com'))
    await mb.api('POST', '/user', { first_name: 'Claire', last_name: 'Martin', email: 'claire.martin@example.com', password: 'Demo-Pass-2026!' });
  const r = await fetch(mb.BASE + '/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'claire.martin@example.com', password: 'Demo-Pass-2026!' }) });
  const sid = (await r.json()).id;
  const { page, fermer } = await mb.ouvrir({ largeur: 1283, hauteur: 704, sessionId: sid });
  page.setDefaultTimeout(90000);
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 3000);
  const nav = page.locator('[data-testid="main-navbar-root"]');
  if (await nav.isVisible().catch(() => false)) { await page.locator('header button').first().click(); await page.waitForTimeout(1200); }
  await page.mouse.move(5, 400); await page.waitForTimeout(500);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/nda.png' });
  const m = await page.locator('main').first().boundingBox(); console.log(m);
  await mb.capturer(page, { x: m.x, y: m.y, width: m.width, height: 704 - m.y }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
