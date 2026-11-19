/**
 * « How to create a dashboard | Getting started with Metabase » (012) rejoué dans Metabase 0.65.6.1 en français.
 * Scénario écrit en trois parties par des sous-agents (une instance Metabase chacun), fusionnées ici :
 *   scenes_a.js  0 → 105,0 s    (exemple « Analyses e-commerce », filtre Lieu, carte lien, nouveau tableau de bord, 4 questions) — NOTES_a.md
 *   scenes_b.js  105,0 → 209,7 s (titre, texte Markdown, enregistrer, déplacer, onglet 2 + section, filtre, largeur, déplacer vers l'onglet) — NOTES_b.md
 *   scenes_c.js  209,7 → 309,4 s (couleur, carte texte, remplacer, dupliquer, export PDF, menus, partage, modifier une question) — NOTES_c.md
 * Chaque temps = instant de l'action dans la vidéo d'origine (relevé à 4 images/s).
 */
const A = require('./scenes_a.js'), B = require('./scenes_b.js'), C = require('./scenes_c.js');
module.exports = (M) => {
  const b = B(M), c = C(M);
  delete b.b_amorce; delete c.c_amorce;   // mises en place autonomes : la partie précédente laisse exactement cet état
  return { ...A(M), ...b, ...c };
};
