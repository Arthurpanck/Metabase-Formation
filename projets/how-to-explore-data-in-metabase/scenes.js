/**
 * « How to explore data in Metabase | Getting started with Metabase » rejoué dans Metabase 0.65 en français.
 * Scénario écrit en trois parties par des sous-agents (une instance Metabase chacun), fusionnées ici :
 *   scenes_a.js  0 → 142,6 s     (palette de commandes, recherche, filtres, bases de données, modèles)  — NOTES_A.md
 *   scenes_b.js  142,6 → 254 s   (table Orders, « En savoir plus sur cette table », champs)           — NOTES_B.md
 *   scenes_c.js  254 → 424,1 s   (collections, Exemples, épingles, favoris, analyses d'utilisation)    — NOTES_C.md
 * Chaque temps = instant de l'action dans la vidéo d'origine (relevé à 4 images/s).
 */
const A = require('./scenes_a.js'), B = require('./scenes_b.js'), C = require('./scenes_c.js');
module.exports = (M) => {
  const b = B(M), c = C(M);
  delete b.b_amorce; delete c.c_amorce;   // mises en place autonomes : inutiles après la partie précédente
  return { ...A(M), ...b, ...c };
};
