// cartes : node cartes.js grille|epingles
const { mb, carte, reglages } = require('./commun.js');
const grille = process.argv[2] === 'grille';
const LOC = 'cdn.metabase.com/learn/images/guide-to-charts/' + (grille ? 'grid-map.png' : 'pin-map.png');
(async () => {
  const c = grille
    ? await carte('Clients par coordonnées', 'map', { 'source-table': 1, aggregation: [['count']],
        breakout: [['field', 52, { binning: { strategy: 'bin-width', 'bin-width': 1 } }], ['field', 58, { binning: { strategy: 'bin-width', 'bin-width': 1 } }]] },
        { 'map.type': 'grid', 'map.latitude_column': 'LATITUDE', 'map.longitude_column': 'LONGITUDE', 'map.metric_column': 'count' })
    : await carte('Emplacements des clients', 'map', { 'source-table': 1 },
        { 'map.type': 'pin', 'map.latitude_column': 'LATITUDE', 'map.longitude_column': 'LONGITUDE' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 820 });
  await reglages(page, c.id); await mb.attendre(page, 3000);
  const sb = await page.getByTestId('sidebar-left').boundingBox();
  const v = await page.getByTestId('visualization-root').boundingBox();
  await mb.capturer(page, { x: sb.x, y: sb.y, width: v.x + v.width - sb.x, height: v.y + v.height - sb.y - 40 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
