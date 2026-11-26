// learn xlookup-vs-joins : étape de jointure Orders + Products dans le constructeur de requêtes
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/spreadsheets-to-databases/orders-query-builder.webp';
(async () => {
  const card = await require('./_commun.js').carte('Commandes avec produits', { display: 'table',
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2,
      joins: [{ alias: 'Products', 'source-table': 3, condition: ['=', ['field', 14, null], ['field', 8, { 'join-alias': 'Products' }]], fields: 'all' }] } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 1000, hauteur: 900 });
  await page.goto(mb.url(`/question/${card.id}/notebook`));
  await mb.attendre(page);
  const titre = await page.getByText('Joindre des données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const cond = await page.getByTestId('join-condition-0').boundingBox();
  await mb.capturer(page, { x: titre.x - 12, y: titre.y - 14, width: 880, height: cond.y + cond.height + 22 - (titre.y - 14) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
