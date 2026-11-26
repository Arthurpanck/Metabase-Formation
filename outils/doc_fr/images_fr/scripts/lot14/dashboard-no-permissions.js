const mb = require('../../mb.js'); const perm = require('./_perm.js'); const E = require('./etat.json'); const fs = require('fs');
const LOC = 'docs/latest/permissions/images/dashboard-no-permissions.png';
(async () => {
  if (!E.dashBleu) {
    const etat = await mb.api('POST', '/card', { name: 'Ventes par État', collection_id: E.bleue, display: 'map', visualization_settings: { 'map.type': 'region', 'map.region': 'us_states' },
      dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]], breakout: [['field', 1, { 'source-field': 11 }]] } } });
    const rouge = await mb.api('POST', '/card', { name: 'Commandes par catégorie', collection_id: E.rouge, display: 'bar', visualization_settings: {},
      dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 18, { 'source-field': 14 }]] } } });
    const d = await mb.api('POST', '/dashboard', { name: 'Tableau de bord de la collection bleue', collection_id: E.bleue });
    await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: [
      { id: -1, card_id: rouge.id, row: 0, col: 0, size_x: 12, size_y: 8, parameter_mappings: [], visualization_settings: {} },
      { id: -2, card_id: etat.id, row: 0, col: 12, size_x: 12, size_y: 8, parameter_mappings: [], visualization_settings: {} }] });
    E.dashBleu = d.id; fs.writeFileSync(__dirname + '/etat.json', JSON.stringify(E, null, 1));
  }
  await perm({ 1: { [E.bleue]: 'none', [E.rouge]: 'none' }, [E.gclients]: { [E.bleue]: 'read', [E.rouge]: 'none' } });
  try {
    const s = await fetch(mb.BASE + '/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'ines.moreau@exemple.fr', password: 'Lot14-motdepasse!' }) }).then(r => r.json());
    const { page, fermer } = await mb.ouvrir({ largeur: 1280, hauteur: 800, sessionId: s.id });
    await page.goto(mb.url(`/dashboard/${E.dashBleu}`)); await mb.attendre(page, 3000);
    await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/l14/dnp.png' });
    await mb.capturer(page, { x: 100, y: 62, width: 1080, height: 455 }, LOC);
    console.log(mb.comparer(LOC)); await fermer();
  } finally { await perm({ 1: { [E.bleue]: 'write', [E.rouge]: 'write' } }); }
})().catch(e => { console.error(e); process.exit(1); });
