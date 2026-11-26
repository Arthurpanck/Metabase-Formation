const { mb, LOT, carte, texte, titre } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/autorefresh.png';
(async () => {
  const c = await carte('Diagramme de flux utilisateur', { 'source-table': 7, aggregation: [['count']], breakout: [['field', 32, null], ['field', 29, null]], filter: ['not-null', ['field', 29, null]] }, 'sankey');
  const d = await mb.api('POST', '/dashboard', { name: 'Analyses e-commerce', collection_id: 9 });
  const T = [{ id: -1, name: 'Vue d’ensemble' }, { id: -2, name: 'Performance du portefeuille' }, { id: -3, name: 'Analyse du site web' }];
  const v = vs => ({ visualization_settings: vs, parameter_mappings: [] });
  await mb.api('PUT', `/dashboard/${d.id}`, { width: 'full', tabs: T,
    parameters: [{ id: 'p04dr', name: 'Plage de dates', slug: 'plage', type: 'date/all-options', sectionId: 'date' }],
    dashcards: [
      { id: -1, card_id: null, dashboard_tab_id: -3, row: 0, col: 0, size_x: 24, size_y: 1, ...v(titre('Analyse du site web', { 'dashcard.background': false })) },
      { id: -2, card_id: null, dashboard_tab_id: -3, row: 1, col: 0, size_x: 24, size_y: 1, ...v(texte('Un aperçu de notre tunnel client et des performances du site web', { 'dashcard.background': false })) },
      { id: -3, card_id: c.id, dashboard_tab_id: -3, row: 2, col: 0, size_x: 15, size_y: 6, visualization_settings: {},
        parameter_mappings: [{ parameter_id: 'p04dr', card_id: c.id, target: ['dimension', ['field', 35, null]] }] }] });
  const full = await mb.api('GET', `/dashboard/${d.id}`);
  const tab3 = full.tabs.find(t => t.name === 'Analyse du site web').id;
  const { page, fermer } = await mb.ouvrir({ largeur: 1000, hauteur: 800 });
  await page.goto(mb.url(`/dashboard/${d.id}?tab=${tab3}`));
  await mb.attendre(page, 1500);
  await page.getByLabel('Déplacer, mettre à la corbeille, et plus…').click();
  await page.waitForTimeout(600);
  await page.getByRole('menuitem', { name: 'Actualisation auto' }).hover();
  await page.waitForTimeout(400);
  await page.getByRole('menuitem', { name: 'Actualisation auto' }).click().catch(() => {});
  await page.waitForTimeout(800);
  const h = await page.getByTestId('dashboard-header').boundingBox();
  await mb.capturer(page, { x: 10, y: h.y - 4, width: 980, height: 367 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
