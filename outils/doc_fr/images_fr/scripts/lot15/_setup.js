// Contenu commun du lot 15 : collection, questions, tableau de bord à onglets
const mb = require('../../mb.js'); const fs = require('fs');
const F = (id, o = null) => ['field', id, o];
const P = o => ({ 'source-field': 14, ...(o || {}) });
(async () => {
  const col = await mb.api('POST', '/collection', { name: 'Croissance', parent_id: null });
  const q = (name, display, query, vs = {}) => mb.api('POST', '/card', { name, display, collection_id: col.id, visualization_settings: vs,
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, ...query } } });
  const parCat = await q('Total des commandes par catégorie de produit', 'bar', { aggregation: [['count']], breakout: [F(18, P())] });
  const caTrim = await q('Chiffre d’affaires par trimestre', 'scalar', { aggregation: [['sum', F(5)]], filter: ['time-interval', F(13), 'current', 'quarter'] });
  const objectif = await q('Objectif de chiffre d’affaires du trimestre', 'progress', { aggregation: [['sum', F(5)]], filter: ['time-interval', F(13), 'current', 'quarter'] }, { 'progress.goal': 250000 });
  const totTrim = await q('Total des commandes du trimestre', 'scalar', { aggregation: [['count']], filter: ['time-interval', F(13), 'current', 'quarter'] });
  const caMois = await q('Chiffre d’affaires et commandes au fil du temps', 'combo', { aggregation: [['sum', F(5)], ['count']], breakout: [F(13, { 'temporal-unit': 'quarter' })] });
  const moyCat = await q('Commandes et total moyen par catégorie', 'table', { aggregation: [['count'], ['avg', F(5)]], breakout: [F(18, P()), F(13, { 'temporal-unit': 'year' })] });
  const dash = await mb.api('POST', '/dashboard', { name: 'Aperçu e-commerce', collection_id: col.id });
  const params = [
    { id: 'p_date', name: 'Plage de dates', slug: 'plage_de_dates', type: 'date/all-options', sectionId: 'date' },
    { id: 'p_unit', name: 'Regroupement par date', slug: 'regroupement', type: 'temporal-unit', sectionId: 'temporal-unit' },
    { id: 'p_cat', name: 'Catégorie de produit', slug: 'categorie', type: 'string/=', sectionId: 'string', default: ['Doohickey', 'Gadget', 'Gizmo', 'Widget'] },
    { id: 'p_vend', name: 'Vendeur', slug: 'vendeur', type: 'string/=', sectionId: 'string' },
  ];
  const map = (cid) => [
    { parameter_id: 'p_date', card_id: cid, target: ['dimension', F(13)] },
    { parameter_id: 'p_cat', card_id: cid, target: ['dimension', F(18, P())] },
    { parameter_id: 'p_vend', card_id: cid, target: ['dimension', F(34, P())] }];
  const tabs = [{ id: -1, name: 'Vue d’ensemble' }, { id: -2, name: 'Performance du portefeuille' }, { id: -3, name: 'Analyse du site web' }];
  const txt = (id, tab, row, text, sx = 24, sy = 1) => ({ id, card_id: null, dashboard_tab_id: tab, row, col: 0, size_x: sx, size_y: sy, parameter_mappings: [],
    visualization_settings: { virtual_card: { name: null, display: 'text', visualization_settings: {}, dataset_query: {}, archived: false }, text } });
  const dashcards = [
    txt(-1, -1, 0, '## Santé globale de l’activité', 24, 1),
    txt(-2, -1, 1, 'Les indicateurs clés *semblent solides* grâce à la croissance mensuelle régulière du chiffre d’affaires, qui suit la hausse du nombre de commandes', 24, 1),
    { id: -3, card_id: caTrim.id, dashboard_tab_id: -1, row: 2, col: 0, size_x: 8, size_y: 4, parameter_mappings: map(caTrim.id), visualization_settings: {} },
    { id: -4, card_id: objectif.id, dashboard_tab_id: -1, row: 2, col: 8, size_x: 8, size_y: 4, parameter_mappings: map(objectif.id), visualization_settings: {} },
    { id: -5, card_id: totTrim.id, dashboard_tab_id: -1, row: 2, col: 16, size_x: 8, size_y: 4, parameter_mappings: map(totTrim.id), visualization_settings: {} },
    { id: -6, card_id: caMois.id, dashboard_tab_id: -1, row: 6, col: 0, size_x: 24, size_y: 6, parameter_mappings: [...map(caMois.id), { parameter_id: 'p_unit', card_id: caMois.id, target: ['dimension', F(13, { 'temporal-unit': 'quarter' })] }], visualization_settings: {} },
    txt(-7, -2, 0, '## Produits les plus performants', 24, 1),
    txt(-8, -2, 1, 'Voici la répartition des produits et de leurs performances, filtrée ici sur Doohickey, Gizmo, Gadget et Widget.', 24, 1),
    { id: -9, card_id: parCat.id, dashboard_tab_id: -2, row: 2, col: 0, size_x: 12, size_y: 6, parameter_mappings: map(parCat.id), visualization_settings: {} },
    { id: -10, card_id: moyCat.id, dashboard_tab_id: -2, row: 2, col: 12, size_x: 12, size_y: 6, parameter_mappings: map(moyCat.id), visualization_settings: {} },
  ];
  await mb.api('PUT', `/dashboard/${dash.id}`, { parameters: params, tabs, dashcards });
  const ids = { col: col.id, parCat: parCat.id, caTrim: caTrim.id, objectif: objectif.id, totTrim: totTrim.id, caMois: caMois.id, moyCat: moyCat.id, dash: dash.id };
  fs.writeFileSync(__dirname + '/ids.json', JSON.stringify(ids, null, 1));
  console.log(ids);
})().catch(e => { console.error(e); process.exit(1); });
