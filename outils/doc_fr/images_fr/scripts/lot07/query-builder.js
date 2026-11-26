const { mb, carte } = require('./_commun.js');
const LOC = 'cdn.metabase.com/learn/images/metabase-and-your-db/query-builder.webp';
(async () => {
  const card = await carte('Commandes de produits par catégorie', { 'source-table': 3,
    joins: [{ alias: 'Orders', 'source-table': 2, condition: ['=', ['field', 8, null], ['field', 14, { 'join-alias': 'Orders' }]], fields: 'all' }],
    filter: ['and', ['time-interval', ['field', 63, null], -1, 'year'], ['>', ['field', 44, null], 100]],
    aggregation: [['count'], ['avg', ['field', 44, null]]],
    breakout: [['field', 18, null], ['field', 63, { 'temporal-unit': 'month' }]],
    'order-by': [['asc', ['aggregation', 0]]] }, 'line');
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 1100 });
  await page.goto(mb.url(`/question/${card.id}/notebook`));
  await mb.attendre(page, 1500);
  const haut = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const bas = await page.getByRole('button', { name: 'Colonne personnalisée' }).last().boundingBox();
  await mb.capturer(page, { x: haut.x - 20, y: haut.y - 20, width: 1300 - (haut.x - 20) - 20, height: bas.y + bas.height + 20 - (haut.y - 20) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
