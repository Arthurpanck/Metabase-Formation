// Événement de chronologie sur une série temporelle (survol de l'icône)
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/example-event.png';
const SC = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const card = await mb.api('POST', '/card', { name: 'Commandes par mois', display: 'line', collection_id: 8, visualization_settings: {},
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']],
      filter: ['between', ['field', 13, null], '2024-01-01', '2025-12-31'],
      breakout: [['field', 13, { 'temporal-unit': 'month' }]] } } });
  const tl = await mb.api('POST', '/timeline', { name: 'Lancements', collection_id: 8, icon: 'cake' });
  await mb.api('POST', '/timeline-event', { timeline_id: tl.id, name: 'Lancement du produit', timestamp: '2025-09-04T00:00:00Z', time_matters: false, timezone: 'Europe/Paris', icon: 'cake' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 700 });
  await page.goto(mb.url(`/question/${card.id}`));
  await mb.attendre(page, 2000);
  await page.screenshot({ path: SC + 'ev.png' });
  console.log(card.id);
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
