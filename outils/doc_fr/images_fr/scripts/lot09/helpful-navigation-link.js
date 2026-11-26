// Product Detail avec carte de texte « Retour à Orders Overview » (copie dédiée du tableau de bord 35)
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/custom-destinations-choose-what-happens-when-people-click-on-charts-in-your-dashboard/helpful-navigation-link.png';
(async () => {
  const d = await mb.api('POST', '/dashboard', { name: 'Product Detail', collection_id: 8 });
  const t = c => ['dimension', ['field', c, null], { 'stage-number': 0 }];
  await mb.api('PUT', `/dashboard/${d.id}`, { width: 'full', parameters: [{ id: 'pid', name: 'ID', slug: 'id', type: 'id', sectionId: 'id', default: [35] }], dashcards: [
    { id: -1, card_id: 216, row: 0, col: 0, size_x: 12, size_y: 4, visualization_settings: {}, parameter_mappings: [{ parameter_id: 'pid', card_id: 216, target: t(8) }] },
    { id: -2, card_id: 217, row: 0, col: 12, size_x: 12, size_y: 4, visualization_settings: {}, parameter_mappings: [{ parameter_id: 'pid', card_id: 217, target: t(14) }] },
    { id: -3, card_id: null, row: 4, col: 0, size_x: 24, size_y: 2, parameter_mappings: [], visualization_settings: { virtual_card: { name: null, display: 'text', visualization_settings: {}, dataset_query: {}, archived: false },
      text: '# [Retour à Orders Overview](/dashboard/36)', 'text.align_horizontal': 'center', 'text.align_vertical': 'middle' } }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1457, hauteur: 700 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 3000);
  const h = await page.getByTestId('dashboard-header').boundingBox();
  await mb.capturer(page, { x: 0, y: h.y, width: 1457, height: 484 }, LOC);
  console.log(d.id, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
