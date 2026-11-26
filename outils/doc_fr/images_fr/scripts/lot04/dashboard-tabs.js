const { mb, LOT, carte } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/dashboard-tabs.png';
(async () => {
  const c = await carte('Commandes', { 'source-table': 2, aggregation: [['count']] }, 'scalar');
  const d = await mb.api('POST', '/dashboard', { name: 'Tableau de bord d’exemple', collection_id: 9 });
  await mb.api('PUT', `/dashboard/${d.id}`, { width: 'full', tabs: [{ id: -1, name: 'Principal' }, { id: -2, name: 'Activation' }, { id: -3, name: 'Rétention' }],
    dashcards: [{ id: -1, card_id: c.id, dashboard_tab_id: -1, row: 0, col: 0, size_x: 6, size_y: 3, parameter_mappings: [], visualization_settings: {} }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 740, hauteur: 600 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 800);
  const h = await page.getByTestId('dashboard-header').boundingBox();
  await mb.capturer(page, { x: 4, y: h.y - 2, width: 732, height: 134 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
