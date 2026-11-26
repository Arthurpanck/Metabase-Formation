// sql-variables : notebook-editor — constructeur de requêtes (jointure Products, filtre Created At 2025, somme Quantity par catégorie). Échelle 1.
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/create-filter-widgets-for-charts-using-sql-variables/notebook-editor.png';
const enc = o => Buffer.from(JSON.stringify(o)).toString('base64');
(async () => {
  const q = { 'source-table': 2,
    joins: [{ alias: 'Products', 'source-table': 3, condition: ['=', ['field', 14, null], ['field', 8, { 'join-alias': 'Products' }]], fields: 'all' }],
    filter: ['between', ['field', 13, null], '2025-01-01', '2026-01-01'],
    aggregation: [['sum', ['field', 2, null]]], breakout: [['field', 18, { 'join-alias': 'Products' }]] };
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900, echelle: 1 });
  await page.goto(mb.url('/question/notebook#' + enc({ dataset_query: { database: 1, type: 'query', query: q }, display: 'table', visualization_settings: {} })));
  await mb.attendre(page, 1500);
  if (process.argv[2] === 'x') { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  const haut = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: haut.x - 20, y: haut.y - 15, width: 1300 - (haut.x - 20), height: bas.y + bas.height + 15 - (haut.y - 15) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
