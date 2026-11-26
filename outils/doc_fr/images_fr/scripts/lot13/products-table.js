// learn dimensions-and-measures : la table Products de la base d'exemple (en-têtes + 9 lignes)
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/dimensions-and-measures/products-table.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 3 } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1400, hauteur: 900 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64')));
  await mb.attendre(page, 1500);
  const root = page.getByTestId('table-root').first();
  const b = await root.boundingBox();
  // en-tête + 9 lignes ; largeur limitée aux 8 colonnes visibles
  const hdr = await page.getByTestId('header-cell').filter({ hasText: 'Created At' }).first().boundingBox();
  await mb.capturer(page, { x: b.x, y: b.y, width: Math.min(hdr.x + hdr.width + 10 - b.x, 1040), height: 362 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
