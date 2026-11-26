const { mb, LOT, carte } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/visualize-another-way.png';
(async () => {
  const c = await carte('Nombre de commandes', { 'source-table': 2, aggregation: [['count']] }, 'scalar');
  const d = await mb.api('POST', '/dashboard', { name: 'Tableau de bord élégant', collection_id: 9 });
  await mb.api('PUT', `/dashboard/${d.id}`, { width: 'fixed', tabs: [{ id: -1, name: 'Onglet 1' }, { id: -2, name: 'Onglet 2' }],
    dashcards: [{ id: -1, card_id: c.id, dashboard_tab_id: -2, row: 0, col: 0, size_x: 12, size_y: 6, parameter_mappings: [], visualization_settings: {} }] });
  const full = await mb.api('GET', `/dashboard/${d.id}`);
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 800 });
  await page.goto(mb.url(`/dashboard/${d.id}?tab=${full.tabs[1].id}`));
  await mb.attendre(page, 1000);
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.waitForTimeout(800);
  await page.getByTestId('dashcard').first().hover();
  await page.waitForTimeout(400);
  await page.getByLabel('Visualiser autrement').first().hover();
  await page.waitForTimeout(700);
  const t = await page.getByRole('tab').first().boundingBox();
  const dc = await page.getByTestId('dashcard').first().boundingBox();
  await mb.capturer(page, { x: dc.x - 18, y: t.y - 16, width: 817, height: 369 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
