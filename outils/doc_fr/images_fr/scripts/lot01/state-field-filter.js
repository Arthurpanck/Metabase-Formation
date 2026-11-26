const { mb, P, COL, tag } = require('./commun.js');
const LOC = P + 'state-field-filter.png';
(async () => {
  const t = tag('state', { 'display-name': 'State', type: 'dimension', dimension: ['field', 1, null], 'widget-type': 'string/=' });
  const c = await mb.api('POST', '/card', { name: 'Question SQL avec filtre de champ State', display: 'table', collection_id: COL, visualization_settings: {},
    dataset_query: { database: 1, type: 'native', native: { query: 'SELECT * FROM people WHERE {{state}}', 'template-tags': { state: t } } } });
  const d = await mb.api('POST', '/dashboard', { name: 'Exemple de tableau de bord avec filtre d’emplacement', collection_id: COL });
  await mb.api('PUT', `/dashboard/${d.id}`, { parameters: [{ id: 'st', name: 'État', slug: 'etat', type: 'string/=', sectionId: 'location' }],
    dashcards: [{ id: -1, card_id: c.id, row: 0, col: 0, size_x: 16, size_y: 6, parameter_mappings: [], visualization_settings: {} }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1244, hauteur: 700 });
  await page.goto(mb.url(`/dashboard/${d.id}`)); await mb.attendre(page, 1500);
  await page.getByLabel('Modifier le tableau de bord').click(); await mb.attendre(page, 1000);
  await page.getByTestId('edit-dashboard-parameters-widget-container').getByText('État').click().catch(async () => { await page.getByText('État', { exact: true }).first().click(); });
  await mb.attendre(page, 1000);
  await page.getByTestId('dashcard').getByRole('button', { name: /Sélectionner/ }).first().click().catch(async () => { await page.getByTestId('dashcard').getByText(/Sélectionner/).first().click(); });
  await page.waitForTimeout(1000);
  await page.mouse.move(5, 690);
  await page.screenshot({ path: '/tmp/images_fr/l01_dbg.png' });
  await mb.capturer(page, { x: 0, y: 0, width: 1244, height: 586 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
