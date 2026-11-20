/**
 * « How Metabase works with your database » (062, 439,4 s) rejoué en français (Metabase 0.65.6.2).
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s par le sous-agent Analyse).
 * Deux parties, fusionnées dans l'ordre de la vidéo :
 *   scenes_anim.js : le « tableau lumineux » (présentatrice + schéma dessiné) -> schéma animé FR plein cadre (anim/anim.html)
 *   scenes_mb.js   : les passages Metabase (éditeur SQL, éditeur de requête, bases de données, modèles) et les incrustations
 */
const fs = require('fs'), path = require('path');
const opt = (f) => fs.existsSync(path.join(__dirname, f)) ? require('./' + f) : () => ({});
const ANIM = opt('scenes_anim.js'), MB = opt('scenes_mb.js');
const ORDRE = ['s01', 'm02', 's03', 'm04', 's05', 'm06', 's07', 'm08', 's09a', 'i1', 's09b', 'm10', 's11a', 'i2', 's11b',
  'm12', 's13a', 'i3', 's13b', 'm14', 's15'];
module.exports = (M) => {
  const tout = { ...ANIM(M), ...MB(M) };
  const r = {};
  for (const n of ORDRE) if (tout[n]) r[n] = tout[n];
  for (const n of Object.keys(tout)) if (!r[n]) r[n] = tout[n];   // scènes auxiliaires éventuelles (mise en place…)
  return r;
};
