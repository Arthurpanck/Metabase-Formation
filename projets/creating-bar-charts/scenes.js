/**
 * « Creating bar charts | Metabase tutorial » rejoué dans Metabase 0.65.6 en français.
 * Scénario écrit en trois parties par des sous-agents (une instance Metabase chacun), fusionnées ici :
 *   scenes_a.js  0 → 109,8 s    (Products : Résumer, Nombre par Category, tri, couleur, valeurs, libellé d'axe)  — NOTES_A.md
 *   scenes_b.js  109,8 → 194,5 s (Orders : filtre 12 derniers mois, Category + trimestre, Barres, filtre « Cette année ») — NOTES_B.md
 *   scenes_c.js  194,5 → 278 s   (empilement, valeurs, ordre des séries, palette, échange des dimensions de l'axe X) — NOTES_C.md
 * Chaque temps = instant de l'action dans la vidéo d'origine (relevé à 4 images/s).
 */
const A = require('./scenes_a.js'), B = require('./scenes_b.js'), C = require('./scenes_c.js');
module.exports = (M) => {
  const b = B(M), c = C(M);
  delete b.b_amorce; delete c.c_amorce;   // mises en place autonomes : la partie précédente laisse exactement cet état
  return { ...A(M), ...b, ...c };
};
