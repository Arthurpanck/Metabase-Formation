/**
 * « Metabase concepts | Getting started with Metabase » rejoué dans Metabase 0.65 en français.
 * Scénario écrit en trois parties par des sous-agents (une instance Metabase chacun), fusionnées ici :
 *   scenes_a.js  0 → 67,5 s   (tableaux de bord, filtres)               — NOTES_A.md
 *   scenes_b.js  67 → 167,2 s (question, éditeur, SQL, exploration)      — NOTES_B.md
 *   scenes_c.js  167,5 → 289,4 s (modèles, métriques, collections)      — NOTES_C.md
 * Chaque temps = instant de l'action dans la vidéo d'origine (relevé à 4 images/s).
 */
const A = require('./scenes_a.js'), B = require('./scenes_b.js'), C = require('./scenes_c.js');
module.exports = (M) => {
  const b = B(M);
  delete b.b_amorce;   // mise en place autonome de la partie B : inutile après la partie A
  return { ...A(M), ...b, ...C(M) };
};
