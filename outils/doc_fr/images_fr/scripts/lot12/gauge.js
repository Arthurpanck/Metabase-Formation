const { mb, carte, reglages } = require('./commun.js');
(async () => {
const LOC = 'cdn.metabase.com/learn/images/guide-to-charts/gauge.png';
  const c = await carte('Note moyenne des produits', 'gauge', { 'source-table': 3, aggregation: [['avg', ['field', 16, null]]] },
    { 'gauge.segments': [
      { min: 0, max: 1, color: '#ED6E6E', label: 'Mauvais' }, { min: 1, max: 2, color: '#F9CF48', label: 'Bof' },
      { min: 2, max: 3, color: '#84BB4C', label: 'Correct' }, { min: 3, max: 4, color: '#509EE3', label: 'Bien' },
      { min: 4, max: 5, color: '#7172AD', label: 'Excellent' } ] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 760 });
  await reglages(page, c.id);
  const sb = await page.getByTestId('sidebar-left').boundingBox();
  const v = await page.getByTestId('visualization-root').boundingBox();
  console.log(sb, v);
  await mb.capturer(page, { x: sb.x, y: sb.y, width: 1220, height: v.height - 8 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
