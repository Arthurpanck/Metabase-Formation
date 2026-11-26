const { mb, P, carte, union, pad, notebook, boite } = require('./commun.js');
const LOC = P + 'summarize.png';
(async () => {
  const c = await carte('Commandes résumées', { 'source-table': 2, aggregation: [['count'], ['avg', ['field', 5, null]]],
    breakout: [['field', 18, { 'source-field': 14 }], ['field', 13, { 'temporal-unit': 'month' }]] });
  const { page, fermer } = await notebook(c.id, { largeur: 1190 });
  const b = await require('./commun.js').etape(page, 'step-summarize');
  await mb.capturer(page, pad(b, 16, 8, 8, 6), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
