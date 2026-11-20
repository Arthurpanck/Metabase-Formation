/**
 * « How to use models in Metabase » (056) rejoué dans Metabase 0.65.6.2 en français.
 * Scénario écrit en quatre parties par des sous-agents (une instance Metabase chacun), fusionnées ici :
 *   scenes_a.js    0 → 101,5 s   (accueil, Modèles, Bases de données, table Feedback, fiche du compte, tableau de bord
 *                                 « Rapport d'enquête », va-et-vient vers les tables, question et carnet)        — NOTES_A.md
 *   scenes_b.js  101,5 → 230 s   (nouveau modèle : éditeur, colonnes personnalisées, aperçu, enregistrement ; deux
 *                                 questions sur le modèle)                                                         — NOTES_B.md
 *   scenes_c.js  230 → 305,83 s  (table Accounts, expression du modèle, question enregistrée dans un tableau de bord,
 *                                 filtre, métadonnées du modèle, filtre à nouveau)                                — NOTES_C.md
 *   scenes_d.js 305,83 → 362,72  (question sur Invoices, administration : persistance des modèles, récapitulatif) — NOTES_D.md
 * Chaque partie commence par une coupe autonome (elle retrouve ou crée ce dont elle a besoin) ; outils communs : commun.js.
 * Chaque temps = instant de l'action dans la vidéo d'origine (relevé à 4 images/s). Écran de fin : config.json (montage).
 */
const A = require('./scenes_a.js'), B = require('./scenes_b.js'), C = require('./scenes_c.js'), D = require('./scenes_d.js');
module.exports = (M) => ({ ...A(M), ...B(M), ...C(M), ...D(M) });
