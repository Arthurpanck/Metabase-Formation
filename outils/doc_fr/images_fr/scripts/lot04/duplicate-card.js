const { mb, LOT, carte } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/duplicate-card.png';
(async () => {
  const c = await carte('Commandes par mois', { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, 'line');
  const d = await mb.api('POST', '/dashboard', { name: 'Tableau de bord d’exemple', collection_id: 9 });
  await mb.api('PUT', `/dashboard/${d.id}`, { width: 'full', tabs: [{ id: -1, name: 'Onglet 1' }],
    dashcards: [{ id: -1, card_id: c.id, dashboard_tab_id: -1, row: 0, col: 3, size_x: 11, size_y: 8, parameter_mappings: [], visualization_settings: {} }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1404, hauteur: 800 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1000);
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.waitForTimeout(800);
  await page.getByTestId('dashcard').first().hover();
  await page.waitForTimeout(400);
  await page.getByLabel('Dupliquer').first().hover();
  await page.waitForTimeout(700);
  const h = await page.getByTestId('dashboard-header').boundingBox();
  await mb.capturer(page, { x: 0, y: h.y, width: 1404, height: 593 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
