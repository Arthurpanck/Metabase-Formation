// Gabarit « dessin d'origine + libellés français » : l'original anglais en fond, masques unis sur ses textes, textes SVG (y = ligne de base).
// window.CFG = { img, W, H, masques:[[x,y,w,h,couleur]], textes:[[x, yBase, texte, taille, couleur, poids, ancre('start'|'middle'|'end'), espacement]] , svg: '<chaine svg supplémentaire>' }
(function () {
  const C = window.CFG, ns = 'http://www.w3.org/2000/svg';
  document.body.style.cssText = `margin:0;overflow:hidden;width:${C.W}px;height:${C.H}px;position:relative`;
  const im = document.createElement('img'); im.src = 'file:///home/user/originaux_en/' + C.img;
  im.style.cssText = `position:absolute;left:0;top:0;width:${C.W}px;height:${C.H}px`; document.body.appendChild(im);
  const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('width', C.W); svg.setAttribute('height', C.H);
  svg.setAttribute('style', 'position:absolute;left:0;top:0'); document.body.appendChild(svg);
  let h = '';
  (C.masques || []).forEach(([x, y, w, hh, c]) => { h += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${c}"/>`; });
  h += C.svg || '';
  (C.textes || []).forEach(([x, y, t, s, c, p, a, e]) => {
    const lignes = String(t).split('\n');
    lignes.forEach((l, i) => {
      h += `<text x="${x}" y="${y + i * s * (C.interligne || 1.2)}" font-family="LatoL" font-size="${s}" fill="${c}" font-weight="${p || 400}" text-anchor="${a || 'start'}" letter-spacing="${e || 0}">${l}</text>`;
    });
  });
  svg.innerHTML = h;
})();
