const { mb, P, carte, union, pad, notebook, boite } = require('./commun.js');
const LOC = P + 'join.png';
(async () => {
  const c = await carte('Commandes et produits', { 'source-table': 2,
    joins: [{ alias: 'Products', 'source-table': 3, condition: ['=', ['field', 14, null], ['field', 8, { 'join-alias': 'Products' }]], fields: 'all' }] });
  const { page, fermer } = await notebook(c.id, { largeur: 1190 });
  const b = await require('./commun.js').etape(page, 'step-join');
  await mb.capturer(page, pad(b, 16, 8, 8, 6), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
