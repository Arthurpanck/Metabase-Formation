/**
 * « How to summarize data | Getting started with Metabase » rejoué dans Metabase 0.65.6 en français.
 * Scénario écrit en trois parties par des sous-agents (une instance Metabase chacun), fusionnées ici :
 *   scenes_a.js  0 → 98 s     (table Orders, Résumer, Nombre de lignes, Somme de Total)     — NOTES_A.md
 *   scenes_b.js  98 → 170 s   (Regrouper par Created At, glisser, infobulles, par année)    — NOTES_B.md
 *   scenes_c.js  170 → 262,5 s (somme cumulée, tableau, Visualisation, Accounts, carte)    — NOTES_C.md
 * Chaque temps = instant de l'action dans la vidéo d'origine (relevé à 4 images/s).
 */
const A = require('./scenes_a.js'), B = require('./scenes_b.js'), C = require('./scenes_c.js');
module.exports = (M) => {
  const b = B(M), c = C(M);
  delete b.b_amorce; delete c.c_amorce;   // mises en place autonomes : la partie précédente laisse le panneau « Résumer » ouvert
  return { ...A(M), ...b, ...c };
};
