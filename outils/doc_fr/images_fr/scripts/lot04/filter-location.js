const { mb, LOT, carte, texte, titre, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/filter-location.png';
(async () => {
  const cat = ['field', 18, { 'source-field': 14 }], ven = ['field', 34, { 'source-field': 14 }];
  const c1 = await carte('Total des commandes par catégorie de produit', { 'source-table': 2, aggregation: [['count']], breakout: [cat] }, 'pie');
  const c2 = await carte('Chiffre d’affaires par catégorie de produit', { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]],
    breakout: [['field', 13, { 'temporal-unit': 'month' }], cat], filter: ['between', ['field', 13, null], '2028-09-01', '2028-12-31'] }, 'bar',
    { 'stackable.stack_type': 'stacked', 'graph.show_values': true, 'graph.x_axis.title_text': '', 'graph.y_axis.labels_enabled': false, 'graph.x_axis.labels_enabled': false });
  const m = id => [{ parameter_id: 'p04pc', card_id: id, target: ['dimension', cat] }, { parameter_id: 'p04dr', card_id: id, target: ['dimension', ['field', 13, null]] },
    { parameter_id: 'p04dg', card_id: id, target: ['dimension', ['field', 13, { 'temporal-unit': 'month' }]] }];
  const d = await tableau('Ventes', [
    { row: 0, col: 0, x: 24, y: 1, vs: titre('Analyse approfondie', { 'dashcard.background': false }), inline: ['p04pc'] },
    { row: 1, col: 0, x: 24, y: 1, vs: texte('Widget et Gizmo sont nos produits phares : ils génèrent le plus de chiffre d’affaires et de commandes', { 'dashcard.background': false }) },
    { card_id: c1.id, row: 2, col: 0, x: 12, y: 6, mappings: [...m(c1.id), { parameter_id: 'p04v', card_id: c1.id, target: ['dimension', ven] }], inline: ['p04v'] },
    { card_id: c2.id, row: 2, col: 12, x: 12, y: 6, mappings: m(c2.id) }],
    [{ id: 'p04dr', name: 'Plage de dates', slug: 'plage', type: 'date/all-options', sectionId: 'date' },
     { id: 'p04dg', name: 'Regroupement de dates', slug: 'regroupement', type: 'temporal-unit', sectionId: 'temporal-unit' },
     { id: 'p04pc', name: 'Catégorie de produit', slug: 'categorie', type: 'string/=', sectionId: 'string', default: ['Doohickey', 'Gadget', 'Gizmo', 'Widget'] },
     { id: 'p04v', name: 'Vendor', slug: 'vendor', type: 'string/=', sectionId: 'string' }]);
  // filtres intégrés aux cartes
  const full = await mb.api('GET', `/dashboard/${d.id}`);
  const inl = { 0: ['p04pc'], 2: ['p04v'] };
  await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: full.dashcards.map(dc => ({ ...dc, inline_parameters: inl[dc.row === 0 ? 0 : (dc.row === 2 && dc.col === 0 ? 2 : -1)] || [] })) });
  const { page, fermer } = await mb.ouvrir({ largeur: 1240, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1500);
  const f = await page.getByTestId('parameter-widget').first().boundingBox();
  const a = await page.getByTestId('dashcard').nth(2).boundingBox(), b = await page.getByTestId('dashcard').nth(3).boundingBox();
  await mb.capturer(page, { x: a.x - 16, y: f.y - 20, width: b.x + b.width - a.x + 56, height: b.y + b.height - f.y + 26 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
