// node _carte.js <cas>
const { mb, carte } = require('./_c.js');
const P = 'docs/latest/questions/images/';
const A = 6, LAT = 57, LON = 21, PAYS = 56;
const eu = { 'map.center_latitude': 50, 'map.center_longitude': 15, 'map.zoom': 4 };
const grille = (bin) => ({ 'source-table': A, aggregation: [['count']], breakout: [['field', LAT, { binning: { strategy: 'bin-width', 'bin-width': bin } }], ['field', LON, { binning: { strategy: 'bin-width', 'bin-width': bin } }]] });
const C = {
  epingles: (n, vs = {}) => ({ n, d: 'map', q: { 'source-table': A }, vs: Object.assign({ 'map.type': 'pin', 'map.latitude_column': 'LATITUDE', 'map.longitude_column': 'LONGITUDE' }, vs) }),
  grille: (n, vs = {}) => ({ n, d: 'map', q: grille(1), vs: Object.assign({ 'map.type': 'grid' }, vs) }),
  monde: n => ({ n, d: 'map', q: { 'source-table': A, aggregation: [['count']], breakout: [['field', PAYS, null]] }, vs: { 'map.type': 'region', 'map.region': 'world_countries' } }),
  etats: (n, d = 'map') => ({ n, d, q: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 1, { 'source-field': 11 }]], ...(d === 'row' ? { 'order-by': [['desc', ['aggregation', 0]]], limit: 10 } : {}) }, vs: d === 'map' ? { 'map.type': 'region', 'map.region': 'us_states' } : {} }),
};
const CAS = {
  'grid-map': { seul: C.grille('Comptes par position', eu), L: 1440, H: 860 },
  'pin-map-with-tooltip': { seul: C.epingles('Comptes', { 'map.pin_type': 'markers', 'map.center_latitude': 46, 'map.center_longitude': 10, 'map.zoom': 5 }), survol: true, L: 1200, H: 860 },
  'pin-type': { tdb: [C.epingles('Carte à marqueurs', { 'map.pin_type': 'markers', 'map.center_latitude': 43, 'map.center_longitude': -78, 'map.zoom': 6 }), C.epingles('Carte en tuiles', { 'map.pin_type': 'tiles', 'map.center_latitude': 40, 'map.center_longitude': -95, 'map.zoom': 4 })], w: 12, h: 6, L: 1200 },
  'map-types': { tdb: [C.epingles('Carte à épingles', { 'map.center_latitude': 48, 'map.center_longitude': 20, 'map.zoom': 3 }), C.grille('Carte en grille', { 'map.center_latitude': 48, 'map.center_longitude': 10, 'map.zoom': 3 }), C.monde('Carte du monde')], w: 8, h: 6, L: 1200 },
  'map-alternative': { tdb: [C.etats('Ventes par État'), C.etats('Ventes par État', 'row')], w: 12, h: 7, L: 1150 },
};
(async () => {
  const k = process.argv[2], c = CAS[k], LOC = P + k + '.png';
  let page, fermer;
  if (c.seul) {
    const s = c.seul, card = await carte(s.n, s.d, s.q, s.vs);
    ({ page, fermer } = await mb.ouvrir({ largeur: c.L, hauteur: c.H }));
    await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 4000);
    if (c.survol) {
      const ms = page.locator('.leaflet-marker-icon');
      const n = await ms.count(); let best = null, bd = 1e9;
      for (let i = 0; i < Math.min(n, 600); i += 3) { const b = await ms.nth(i).boundingBox(); if (!b) continue; const d = Math.hypot(b.x - c.L * 0.33, b.y - c.H * 0.62); if (d < bd) { bd = d; best = b; } }
      if (best) { await page.mouse.move(best.x + best.width / 2, best.y + best.height / 2); await page.waitForTimeout(900); }
      console.log('marqueurs', n);
    } else await page.mouse.move(c.L - 2, c.H - 2);
    const top = await page.getByTestId('qb-header').boundingBox();
    const foot = await page.getByTestId('view-footer').boundingBox();
    const y = top.y + top.height;
    await mb.capturer(page, { x: 0, y, width: c.L, height: foot.y - y }, LOC);
  } else {
    const d = await mb.api('POST', '/dashboard', { name: 'Cartes', collection_id: 6 });
    const dcs = []; let col = 0;
    for (const s of c.tdb) { const card = await carte(s.n, s.d, s.q, s.vs); dcs.push({ id: -1 - dcs.length, card_id: card.id, row: 0, col, size_x: c.w, size_y: c.h, parameter_mappings: [], visualization_settings: {} }); col += c.w; }
    await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: dcs });
    ({ page, fermer } = await mb.ouvrir({ largeur: c.L, hauteur: 800 }));
    await page.goto(mb.url(`/dashboard/${d.id}`)); await mb.attendre(page, 5000);
    await page.mouse.move(c.L - 2, 798);
    const cards = page.getByTestId('dashcard');
    const b0 = await cards.first().boundingBox(), b1 = await cards.last().boundingBox();
    await mb.capturer(page, { x: b0.x - 4, y: b0.y - 4, width: b1.x + b1.width - b0.x + 8, height: b0.height + 8 }, LOC);
  }
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
