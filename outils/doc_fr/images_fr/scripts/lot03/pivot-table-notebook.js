const { carte, notebook, PIVOT_Q } = require('./_commun.js');
(async () => {
  const card = await carte('Sièges et comptes par source, formule et année', 'pivot', PIVOT_Q);
  await notebook(card.id, 'docs/latest/questions/images/pivot-table-notebook.png', { largeur: 1300, haut: 16, hauteurFixe: 300 });
})().catch(e => { console.error(e); process.exit(1); });
