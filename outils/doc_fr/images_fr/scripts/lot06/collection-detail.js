const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/collection-detail.png';
(async () => {
  let col = (await mb.api('GET', '/collection')).find(c => c.name === 'Un aperçu des commandes' && !c.archived);
  if (!col) {
    col = await mb.api('POST', '/collection', { name: 'Un aperçu des commandes', parent_id: 7, description: 'Cartes générées automatiquement.' });
    const Q = (breakout, aggregation) => ({ database: 1, type: 'query', query: { 'source-table': 2, aggregation, breakout } });
    const cards = [
      ['Quantité moyenne par mois', 'line', Q([['field', 13, { 'temporal-unit': 'month' }]], [['avg', ['field', 2, null]]])],
      ['Ventes par coordonnées', 'map', Q([['field', 52, { 'source-field': 11, binning: { strategy: 'default' } }], ['field', 58, { 'source-field': 11, binning: { strategy: 'default' } }]], [['count']])],
      ['Ventes par catégorie de produit', 'row', Q([['field', 18, { 'source-field': 14 }]], [['count']])],
      ['Ventes par produit', 'table', Q([['field', 17, { 'source-field': 14 }]], [['count']])],
    ];
    const ids = [];
    for (const [name, display, dq] of cards) ids.push((await mb.api('POST', '/card', { name, display, collection_id: col.id, visualization_settings: display === 'map' ? { 'map.type': 'grid' } : {}, dataset_query: dq })).id);
    const d = await mb.api('POST', '/dashboard', { name: 'Un aperçu des commandes', description: 'Quelques métriques sur les transactions.', collection_id: col.id, collection_position: 1 });
    await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: ids.map((card_id, i) => ({ id: -1 - i, card_id, row: Math.floor(i / 2) * 6, col: (i % 2) * 12, size_x: 12, size_y: 6, parameter_mappings: [], visualization_settings: {} })) });
  }
  const { page, fermer } = await mb.ouvrir({ largeur: 1210, hauteur: 700 });
  await page.goto(mb.url(`/collection/${col.id}`)); await mb.attendre(page, 1500);
  await page.evaluate(() => { for (const el of document.querySelectorAll('[data-testid="sidebar-collection-link-root"]')) {
    if (!['Nos analyses', 'Votre collection personnelle', 'Examples', 'Exploration et modélisation (lot 6)', 'Un aperçu des commandes'].includes(el.innerText.trim())) (el.closest('li') || el).style.display = 'none'; } });
  await page.mouse.move(1200, 10); await page.waitForTimeout(300);
  await mb.capturer(page, { x: 0, y: 0, width: 1210, height: 625 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
