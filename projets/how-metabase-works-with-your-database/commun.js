/**
 * Outils communs aux deux parties du scénario de la 062 (scenes_anim.js : schéma ; scenes_mb.js : passages Metabase).
 *   grille(t)            -> [a, b] : deux ancres calées sur la grille 30 i/s (aucune image ne tombe entre les deux)
 *   coupe(t, url, pret)  -> coupe franche vers une page : image figée entre les deux ancres, chargement invisible au montage
 * Le schéma animé (anim/anim.html) est servi sur l'origine de Metabase sous /anim-fr/ (route posée par scenes_anim.js).
 */
module.exports = (M) => {
  const { at, anchor, sleep } = M;
  const P = () => M.page;
  const grille = (t) => { const k = Math.ceil(t * 30 - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
  async function coupe(t, url, pret) {
    const [a, b] = grille(t);
    await at(a); anchor(a);
    await sleep(M.DEBUG ? 0 : 250);          // PIEGES v48 : l'image retenue à l'ancre ne doit pas être celle du goto
    await P().goto(M.cfg.base + url);
    if (pret) await pret();
    await P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    anchor(b);
    M.recaler(b);                             // le temps de chargement ne s'ajoute pas au retard de la prise
  }
  return { grille, coupe };
};
