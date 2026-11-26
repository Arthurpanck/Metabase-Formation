const { mb, carte } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/the-push-and-pull-of-analytics/dash.png';
(async () => {
  const n1 = await carte('Inscriptions sur 7 jours', 'scalar', { 'source-table': 1, aggregation: [['count']], filter: ['=', ['field', 30, null], 'Organic'] });
  const n2 = await carte('Utilisateurs très accompagnés', 'scalar', { 'source-table': 1, aggregation: [['count']], filter: ['=', ['field', 30, null], 'Affiliate'] });
  const a = await carte('Téléchargements quotidiens', 'area', { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] });
  const d = await mb.api('POST', '/dashboard', { name: 'Affaires Très Importantes', collection_id: null });
  await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: [
    { id: -1, card_id: n1.id, row: 0, col: 0, size_x: 6, size_y: 5, parameter_mappings: [], visualization_settings: {} },
    { id: -2, card_id: n2.id, row: 5, col: 0, size_x: 6, size_y: 5, parameter_mappings: [], visualization_settings: {} },
    { id: -3, card_id: a.id, row: 0, col: 6, size_x: 18, size_y: 10, parameter_mappings: [], visualization_settings: {} } ] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: 700 });
  try {
    await page.goto(mb.url(`/dashboard/${d.id}`)); await mb.attendre(page, 2500);
    await page.mouse.move(700, 5);
    await mb.capturer(page, null, LOC);
    console.log(mb.comparer(LOC));
  } finally { await fermer(); await mb.api('PUT', `/dashboard/${d.id}`, { archived: true });
    for (const c of [n1, n2, a]) await mb.api('PUT', `/card/${c.id}`, { archived: true }); }
})().catch(e => { console.error(e); process.exit(1); });
