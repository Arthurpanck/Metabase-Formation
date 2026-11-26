// Aides communes au lot04 (tableaux de bord).
const mb = require('../../mb.js');
const COLL = 9; // collection « Tableaux de bord (lot 04) »
const LOT = 'lot04';

function texte(t, extra = {}) {
  return { virtual_card: { name: null, display: 'text', visualization_settings: {}, dataset_query: {}, archived: false }, text: t, ...extra };
}
function titre(t, extra = {}) {
  return { virtual_card: { name: null, display: 'heading', visualization_settings: {}, dataset_query: {}, archived: false }, text: t, ...extra };
}
async function carte(name, query, display = 'table', vs = {}, type = 'query') {
  return mb.api('POST', '/card', { name, display, visualization_settings: vs, collection_id: COLL,
    dataset_query: type === 'native' ? { database: 1, type: 'native', native: query } : { database: 1, type: 'query', query } });
}
// cartes : [{card_id?, vs?, row, col, x, y, mappings?}]
async function tableau(name, cartes, parameters = [], extra = {}) {
  const d = await mb.api('POST', '/dashboard', { name, collection_id: COLL });
  await mb.api('PUT', `/dashboard/${d.id}`, { parameters, ...extra,
    dashcards: cartes.map((c, i) => ({ id: -1 - i, card_id: c.card_id || null, row: c.row || 0, col: c.col || 0,
      size_x: c.x || 12, size_y: c.y || 4, parameter_mappings: c.mappings || [], visualization_settings: c.vs || {},
      ...(c.tab ? { dashboard_tab_id: c.tab } : {}), series: c.series || [] })) });
  return d;
}
module.exports = { mb, COLL, LOT, texte, titre, carte, tableau };

// Tableau de bord « Chiffre d'affaires / Ventes » avec filtres Category, Toutes les options, Regroupement temporel.
async function tableauFiltres(nom = 'Tableau de bord élégant', defauts = {}) {
  const cat = ['field', 18, { 'source-field': 14 }], date = ['field', 13, null];
  const ca = await carte('Chiffre d’affaires', { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]], breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, 'line', { 'graph.colors': undefined });
  const ve = await carte('Ventes', { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, 'line', { 'graph.series_order': undefined });
  const P = [
    { id: 'p04cat', name: 'Category', slug: 'category', type: 'string/=', sectionId: 'string', ...(defauts.cat ? { default: defauts.cat } : {}) },
    { id: 'p04date', name: 'Toutes les options', slug: 'toutes_les_options', type: 'date/all-options', sectionId: 'date', ...(defauts.date ? { default: defauts.date } : {}) },
    { id: 'p04tg', name: 'Regroupement temporel', slug: 'regroupement_temporel', type: 'temporal-unit', sectionId: 'temporal-unit', ...(defauts.tg ? { default: defauts.tg } : {}) }];
  const map = id => [
    { parameter_id: 'p04cat', card_id: id, target: ['dimension', cat] },
    { parameter_id: 'p04date', card_id: id, target: ['dimension', date] },
    { parameter_id: 'p04tg', card_id: id, target: ['dimension', ['field', 13, { 'temporal-unit': 'month' }]] }];
  const d = await tableau(nom, [
    { card_id: ca.id, row: 0, col: 0, x: 12, y: 6, mappings: map(ca.id), vs: { 'graph.colors': ['#88BF4D'] } },
    { card_id: ve.id, row: 0, col: 12, x: 12, y: 6, mappings: map(ve.id), vs: { 'graph.colors': ['#509EE3'] } }], P);
  return { d, ca, ve };
}
module.exports.tableauFiltres = tableauFiltres;

// « Tableau de bord élégant » avec 3 onglets et « Commandes par mois » (+ série « Avis par mois »).
async function tableauOnglets(nom = 'Tableau de bord élégant', extraCartes = [], params = []) {
  const cm = await carte('Commandes par mois', { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, 'line');
  const am = await carte('Avis par mois', { 'source-table': 4, aggregation: [['count']], breakout: [['field', 55, { 'temporal-unit': 'month' }]] }, 'line');
  const d = await mb.api('POST', '/dashboard', { name: nom, collection_id: COLL });
  await mb.api('PUT', `/dashboard/${d.id}`, { parameters: params,
    tabs: [{ id: -1, name: 'Onglet 1' }, { id: -2, name: 'Onglet 2' }, { id: -3, name: 'Onglet 3' }],
    dashcards: [{ id: -1, card_id: cm.id, dashboard_tab_id: -1, row: 0, col: 0, size_x: 24, size_y: 8, parameter_mappings: [], visualization_settings: {}, series: [{ id: am.id }] },
      ...extraCartes.map((c, i) => ({ id: -2 - i, card_id: c.card_id || null, dashboard_tab_id: -1, row: c.row, col: c.col || 0, size_x: c.x, size_y: c.y, parameter_mappings: c.mappings || [], visualization_settings: c.vs || {}, series: [] }))] });
  return { d, cm, am };
}
module.exports.tableauOnglets = tableauOnglets;

// Tableau de bord « événements » en mode édition (filtre de date + carte en barres), renvoie { page, fermer, d }.
async function editionEvenements({ nomCarte = 'Événements par type', largeur = 1440, hauteur = 900, x = 15, y = 7, onglet = false } = {}) {
  const c = await carte(nomCarte, { 'source-table': 7, aggregation: [['count']], breakout: [['field', 29, null]], filter: ['not-null', ['field', 29, null]] }, 'bar');
  const d = await tableau('Tableau de bord élégant', [{ card_id: c.id, row: 0, col: 0, x, y,
    mappings: [{ parameter_id: 'p04df', card_id: c.id, target: ['dimension', ['field', 35, null]] }] }],
    [{ id: 'p04df', name: 'Filtre de date', slug: 'filtre_de_date', type: 'date/all-options', sectionId: 'date' }],
    { width: 'full' });
  const { page, fermer } = await mb.ouvrir({ largeur, hauteur });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1000);
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.waitForTimeout(800);
  return { page, fermer, d, c };
}
module.exports.editionEvenements = editionEvenements;

// « Tableau de bord interactif » : filtres Category, State, City ; cartes par catégorie (barres) et par État (carte).
async function tableauInteractif({ nom = 'Tableau de bord interactif', clicCat = null, mapperCat1 = true, defCat = null, largeur1 = 12 } = {}) {
  const catF = ['field', 18, { 'source-field': 14 }], st = ['field', 1, { 'source-field': 11 }], ci = ['field', 53, { 'source-field': 11 }];
  const c1 = await carte('Commandes par catégorie de produit', { 'source-table': 2, aggregation: [['count']], breakout: [catF] }, 'bar');
  const c2 = await carte('Commandes par État', { 'source-table': 2, aggregation: [['count']], breakout: [st] }, 'map', { 'map.type': 'region', 'map.region': 'us_states' });
  const m = (id, avecCat = true) => [...(avecCat ? [{ parameter_id: 'p04c', card_id: id, target: ['dimension', catF, { 'stage-number': 0 }] }] : []),
    { parameter_id: 'p04s', card_id: id, target: ['dimension', st, { 'stage-number': 0 }] }, { parameter_id: 'p04ci', card_id: id, target: ['dimension', ci, { 'stage-number': 0 }] }];
  const P = [{ id: 'p04c', name: 'Category', slug: 'category', type: 'string/=', sectionId: 'string', ...(defCat ? { default: defCat } : {}) },
    { id: 'p04s', name: 'State', slug: 'state', type: 'string/=', sectionId: 'location' },
    { id: 'p04ci', name: 'City', slug: 'city', type: 'string/=', sectionId: 'location' }];
  const vs1 = clicCat ? { click_behavior: clicCat } : {};
  const d = await tableau(nom, [{ card_id: c1.id, row: 0, col: 0, x: largeur1, y: 6, mappings: m(c1.id, mapperCat1), vs: vs1 },
    { card_id: c2.id, row: 0, col: largeur1, x: 24 - largeur1, y: 6, mappings: m(c2.id) }], P, { width: 'full' });
  return { d, c1, c2 };
}
const mapCat = { p04c: { source: { type: 'column', id: 'CATEGORY', name: 'Product → Category' }, target: { type: 'parameter', id: 'p04c' }, id: 'p04c' } };
module.exports.tableauInteractif = tableauInteractif;
module.exports.mapCat = mapCat;
