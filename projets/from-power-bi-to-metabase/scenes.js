/**
 * « From Power BI to Metabase » (040) rejoué dans Metabase 0.65.6.1 en français.
 * Scénario écrit en trois parties par des sous-agents (une instance Metabase chacun), fusionnées ici :
 *   scenes_a.js  0 → 207,93 s     (bases de données, métadonnées, ajout de données, collections, Nouveau, éditeur) — NOTES_A.md
 *   scenes_b.js  207,93 → 344,1 s (visualisation et réglages, colonne personnalisée, expression de résumé)        — NOTES_B.md
 *   scenes_c.js  344,1 → 446 s    (tableau de bord : cartes, titre, filtre, comportement au clic, exploration)   — NOTES_C.md
 * Les passages Power BI, la face cam et les cartes de l'original sont remplacés au montage (config.json :
 * montage.plans_originaux, montage.cartes) : la fenêtre Metabase y est masquée, chaque partie y fait sa mise en place.
 * Chaque temps = instant de l'action dans la vidéo d'origine (relevé à 4 images/s).
 */
const A = require('./scenes_a.js'), B = require('./scenes_b.js'), C = require('./scenes_c.js');
module.exports = (M) => {
  const b = B(M), c = C(M);
  delete b.b_amorce; delete c.c_amorce;   // mises en place autonomes : inutiles après la partie précédente
  return { ...A(M), ...b, ...c };
};
