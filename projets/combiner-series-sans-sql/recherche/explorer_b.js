// Le blocage : deux métriques + deux regroupements dans l'éditeur (ce que Metabase affiche).
require('./commun')(process.argv[2], async ({ p, cap, B }) => {
  await p.goto(B + '/question/58'); await p.waitForTimeout(5000); await cap('bloque');
  await p.getByTestId('viz-settings-button').click(); await p.waitForTimeout(1500); await cap('bloque_reglages');
});
