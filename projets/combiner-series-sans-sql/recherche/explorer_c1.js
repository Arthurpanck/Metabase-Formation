// Méthode C : question à SumIf, réglages de visualisation (empilement, série Clients en courbe à droite).
require('./commun')(process.argv[2], async ({ p, cap, dlg, ids, B }) => {
  await p.goto(`${B}/question/${ids.c_sumif}`); await p.waitForTimeout(5000); await cap('question');
  const btns = await p.getByRole('button').evaluateAll(es => es.filter(e => e.offsetParent).map(e => (e.getAttribute('aria-label') || '') + '|' + (e.innerText || '').slice(0, 40)));
  console.log(btns.join('\n'));
});
