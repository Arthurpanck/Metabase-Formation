// Méthode D (SQL de l'utilisateur) : la série « Clients » réglée en courbe pointillée à droite, barres empilées.
require('./commun')(process.argv[2], async ({ p, cap, B }) => {
  await p.goto(B + '/question/57'); await p.waitForTimeout(5000); await cap('sql_regle');
});
