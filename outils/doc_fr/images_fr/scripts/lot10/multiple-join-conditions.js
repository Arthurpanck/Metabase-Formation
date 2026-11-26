const { mb, hashQ, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/joins-in-metabase/multiple-join-conditions.png';
(async () => {
  const J = { alias: 'Products', 'source-table': 3, fields: 'all', condition: ['and',
    ['=', ['field', 14, null], ['field', 8, { 'join-alias': 'Products' }]],
    ['=', ['field', 13, { 'temporal-unit': 'month' }], ['field', 63, { 'join-alias': 'Products', 'temporal-unit': 'month' }]]] };
  const { page, fermer } = await ouvrirSur(`/question/notebook#${hashQ({ 'source-table': 2, joins: [J] })}`, { largeur: 1100, hauteur: 1000 });
  const d = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const f = await page.getByRole('button', { name: 'Filtre', exact: true }).filter({ hasText: 'Filtre' }).last().boundingBox();
  await mb.capturer(page, { x: 0, y: d.y - 20, width: 1100, height: f.y - 15 - (d.y - 20) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
