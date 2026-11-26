const { mb, P, carte, union, pad, notebook, boite } = require('./commun.js');
const LOC = P + 'filter.png';
(async () => {
  const c = await carte('Commandes filtrées', { 'source-table': 2,
    filter: ['and', ['time-interval', ['field', 13, null], 'current', 'day'], ['=', ['field', 18, { 'source-field': 14 }], 'Gadget'], ['>=', ['field', 5, null], 15]] });
  const { page, fermer } = await notebook(c.id, { largeur: 1190 });
  const b = await require('./commun.js').etape(page, 'step-filter');
  await mb.capturer(page, pad(b, 16, 8, 8, 6), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
