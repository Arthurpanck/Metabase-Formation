const { mb, hashQ, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/models/notebook-question.png';
(async () => {
  const A = 'People - User', f = (id, o = {}) => ['field', id, { 'join-alias': A, ...o }];
  const q = { 'source-table': 2, joins: [{ alias: A, 'source-table': 1, fields: 'all', condition: ['=', ['field', 11, null], f(4)] }],
    aggregation: [['sum', ['field', 5, null]], ['count'], ['aggregation-options', ['avg', ['field', 5, null]], { name: 'Montant moyen des commandes', 'display-name': 'Montant moyen des commandes' }]],
    breakout: [f(4), f(1), f(61), f(30), f(50, { 'temporal-unit': 'month' })] };
  const { page, fermer } = await ouvrirSur(`/question/notebook#${hashQ(q)}`, { largeur: 960, hauteur: 1000 });
  const d = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const f2 = await page.getByRole('button', { name: 'Filtre', exact: true }).filter({ hasText: 'Filtre' }).last().boundingBox();
  await mb.capturer(page, { x: 0, y: d.y - 20, width: 960, height: f2.y - 10 - (d.y - 20) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
