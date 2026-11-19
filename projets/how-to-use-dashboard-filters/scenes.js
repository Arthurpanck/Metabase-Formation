/**
 * « How to use dashboard filters | Getting started with Metabase » (013) rejoué dans Metabase 0.65.6.1 en français.
 * Scénario écrit en trois parties par des sous-agents (une instance Metabase chacun), fusionnées ici :
 *   scenes_a.js  0 → 65,6 s     (exemple « Aperçu e-commerce » : Période, Catégorie, Emplacement, onglet Démographie) — NOTES_A.md
 *   scenes_b.js  65,6 → 156,8 s (« Tableau de bord formidable » : filtre Catégorie, connexions, déconnexion de l'anneau) — NOTES_B.md
 *   scenes_c.js  156,8 → 288,9 s (filtre « Créé le » trimestre et année, « Titre » contient, Catégorie obligatoire) — NOTES_C.md
 * Chaque temps = instant de l'action dans la vidéo d'origine (relevé à 4 images/s).
 * Avant tout : correction de deux fautes de la traduction FR de Metabase 0.65.6.1 (trimestres « TT », apostrophes doublées),
 * voir scenes_c.js > corrigerTraduction et NOTES_C.md.
 */
const A = require('./scenes_a.js'), B = require('./scenes_b.js'), C = require('./scenes_c.js');
module.exports = (M) => {
  const b = B(M), c = C(M);
  delete b.b_amorce; delete c.c_amorce;   // l'état de départ de chaque partie = l'état de fin de la précédente
  return {
    async traduction() {                   // sans tempo, avant anchor(0)
      if (process.env.TRADUCTION_BRUTE === '1') return;
      await C.corrigerTraduction(M.page, M.cfg.base);
      await M.page.reload();
    },
    ...A(M), ...b, ...c,
  };
};
