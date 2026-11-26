const { mb, P, carte, notebook, etape, pad } = require('./commun.js');
const LOC = P + 'sort-step.png';
(async () => {
  const c = await carte('Produits triés', { 'source-table': 3, 'order-by': [['asc', ['field', 18, null]], ['desc', ['field', 16, null]]] });
  const { page, fermer } = await notebook(c.id, { largeur: 740 });
  const b = await etape(page, 'step-sort');
  await mb.capturer(page, pad(b, 16, 8, 8, 6), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
