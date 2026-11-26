const { mb, P, COL, carte } = require('./commun.js');
const LOC = P + 'download-card-results.png';
(async () => {
  const a = await carte('Personnes par État', { 'source-table': 1, aggregation: [['count']], breakout: [['field', 1, null]] }, 'map',
    { 'map.type': 'region', 'map.region': 'us_states', 'map.dimension': 'STATE', 'map.metric': 'count' });
  const b = await carte('Les cinq premières villes', { 'source-table': 1, aggregation: [['count']], breakout: [['field', 53, null]], 'order-by': [['desc', ['aggregation', 0]]], limit: 5 }, 'row');
  const d = await mb.api('POST', '/dashboard', { name: 'Personnes par lieu', collection_id: COL });
  const params = [{ id: 'st', name: 'État', slug: 'etat', type: 'string/=', sectionId: 'location' }, { id: 'ci', name: 'Ville', slug: 'ville', type: 'string/=', sectionId: 'location' }];
  const pm = id => [['st', 1], ['ci', 53]].map(([p, f]) => ({ parameter_id: p, card_id: id, target: ['dimension', ['field', f, null]] }));
  await mb.api('PUT', `/dashboard/${d.id}`, { width: 'full', parameters: params, dashcards: [
    { id: -1, card_id: a.id, row: 0, col: 0, size_x: 12, size_y: 6, parameter_mappings: pm(a.id), visualization_settings: {} },
    { id: -2, card_id: b.id, row: 0, col: 12, size_x: 12, size_y: 6, parameter_mappings: pm(b.id), visualization_settings: {} }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1160, hauteur: 800 });
  await page.goto(mb.url(`/dashboard/${d.id}`)); await mb.attendre(page, 2000);
  const card = page.getByTestId('dashcard').nth(1);
  await card.hover(); await page.waitForTimeout(400);
  await card.getByTestId('dashcard-menu').click(); await page.waitForTimeout(600);
  await page.getByText('Télécharger les résultats').click(); await page.waitForTimeout(800);
  await page.screenshot({ path: '/tmp/images_fr/l01_dbg.png' });
  const f = await page.getByTestId('dashboard-parameters-widget-container').boundingBox().catch(() => null);
  const y0 = f ? f.y - 10 : 110;
  await mb.capturer(page, { x: 0, y: y0, width: 1160, height: 425 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
