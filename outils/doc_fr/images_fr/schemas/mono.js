// Libellés en Roboto Mono (schémas d'isolation des données / intégration). L(x, yBase, texte, type, couleur, largeurMasque, fondMasque)
window.monoCFG = function (img, W, H) {
  const M = [], T = [];
  const st = { T: [28, 2.4, 700, 24, 30], S: [20, 1.8, 700, 17, 22], D: [19, 0, 400, 16, 22], H: [28, 2.4, 700, 24, 30], T2: [28, 1.2, 700, 24, 30] };
  const L = (x, y, t, k, c, w, fond, ancre) => {
    const [s, e, p, haut, h] = st[k];
    ancre = ancre || 'middle';
    const x0 = ancre === 'middle' ? x - w / 2 : x - 4;
    M.push([x0, y - haut, w, h, fond || '#fff']);
    T.push([x + (ancre === 'middle' ? e / 2 : 0), y, t, s, c, p, ancre, e, 'RobotoMonoL']);
  };
  return { L, cfg: (svg) => ({ img, W, H, masques: M, textes: T, svg: svg || '' }), M };
};
