// Gabarit « dessin d'origine + libellés français » : l'original anglais en fond, masques unis sur ses textes, textes SVG (y = ligne de base).
// window.CFG = { img, W, H, masques:[[x,y,w,h,couleur]], textes:[[x, yBase, texte, taille, couleur, poids, ancre('start'|'middle'|'end'), espacement]] , svg: '<chaine svg supplémentaire>' }
(function () {
  const C = window.CFG, ns = 'http://www.w3.org/2000/svg';
  document.body.style.cssText = `margin:0;overflow:hidden;width:${C.W}px;height:${C.H}px;position:relative`;
  const im = document.createElement('img'); window.__img = im; im.src = 'file:///home/user/originaux_en/' + C.img;
  im.style.cssText = `position:absolute;left:0;top:0;width:${C.W}px;height:${C.H}px`; document.body.appendChild(im);
  const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('width', C.W); svg.setAttribute('height', C.H);
  svg.setAttribute('style', 'position:absolute;left:0;top:0'); document.body.appendChild(svg);
  const construire = () => {
  let h = '', defs = '';
  // couleur 'auto' : dégradé horizontal échantillonné sur les bords gauche et droit du masque (fonds en dégradé)
  let ctx = null;
  const echant = (x, y0, y1) => { const d = ctx.getImageData(Math.max(0, Math.round(x)), Math.round(y0), 1, Math.max(1, Math.round(y1 - y0))).data;
    const med = k => { const v = []; for (let i = k; i < d.length; i += 4) v.push(d[i]); v.sort((a, b) => a - b); return v[v.length >> 1]; };
    return `rgb(${med(0)},${med(1)},${med(2)})`; };
  if ((C.masques || []).some(m => m[4] === 'auto')) {
    const cv = document.createElement('canvas'); cv.width = C.W; cv.height = C.H; ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(window.__img, 0, 0, C.W, C.H);
  }
  (C.masques || []).forEach(([x, y, w, hh, c], i) => {
    if (c === 'auto') {
      const g = `g${i}`; defs += `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${x}" y1="0" x2="${x + w}" y2="0"><stop offset="0" stop-color="${echant(x - 3, y, y + hh)}"/><stop offset="1" stop-color="${echant(x + w + 2, y, y + hh)}"/></linearGradient>`;
      c = `url(#${g})`;
    }
    h += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${c}"/>`; });
  h = `<defs>${defs}</defs>` + h;
  h += C.svg || '';
  (C.textes || []).forEach(([x, y, t, s, c, p, a, e, f]) => {
    const lignes = String(t).split('\n');
    lignes.forEach((l, i) => {
      h += `<text x="${x}" y="${y + i * s * (C.interligne || 1.2)}" font-family="${f || 'LatoL'}" font-size="${s}" fill="${c}" font-weight="${p || 400}" text-anchor="${a || 'start'}" letter-spacing="${e || 0}">${l}</text>`;
    });
  });
  svg.innerHTML = h;
    window.__pret = true;
  };
  if ((C.masques || []).some(m => m[4] === 'auto')) { window.__pret = false; im.decode().then(construire); } else construire();
})();
