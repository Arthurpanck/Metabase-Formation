const { mb, carte, reglages } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/guide-to-charts/waterfall.png';
const SQL = `SELECT 'Pommes' AS produit, 10 AS profit UNION ALL SELECT 'Bananes', -4 UNION ALL SELECT 'Oranges', 15
UNION ALL SELECT 'Pêches', -7 UNION ALL SELECT 'Mangues', 2`;
(async () => {
  const c = await carte('Profit par produit', 'waterfall', null,
    { 'graph.dimensions': ['produit'], 'graph.metrics': ['profit'], 'waterfall.show_total': true }, SQL);
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 820 });
  await reglages(page, c.id);
  await page.getByRole('tab', { name: 'Affichage' }).click(); await mb.attendre(page, 800);
  const sb = await page.getByTestId('sidebar-left').boundingBox();
  const v = await page.getByTestId('visualization-root').boundingBox();
  await mb.capturer(page, { x: sb.x, y: sb.y, width: v.x + v.width - sb.x, height: v.y + v.height - sb.y - 8 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
