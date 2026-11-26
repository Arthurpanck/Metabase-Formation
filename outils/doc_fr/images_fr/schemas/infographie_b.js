// Gabarit « grande infographie » : l'original anglais en fond (pleine résolution), masques sur ses textes, blocs de texte HTML
// (retour à la ligne, <b>, <i>, <u>) placés par la ligne de base de leur première ligne.
// window.CFG = { img, W, H,                       // W×H = taille CSS (image native / échelle de rendu.js)
//   masques: [[x, y, w, h, couleur|'auto']],     // 'auto' : médiane des pixels du pourtour du masque dans l'original
//   blocs:   [[x, yBase, largeur, html, taille, couleur, poids, align, interligne, espacement]] }
//   align : 'left' | 'center' | 'right' (x = bord gauche du bloc dans tous les cas) ; interligne en px (défaut 1.4 × taille)
(function () {
  const C = window.CFG;
  window.__pret = false;
  document.body.style.cssText = `margin:0;overflow:hidden;width:${C.W}px;height:${C.H}px;position:relative;font-family:LatoL,sans-serif`;
  const im = document.createElement('img'); im.src = 'file:///home/user/originaux_en/' + C.img;
  im.style.cssText = `position:absolute;left:0;top:0;width:${C.W}px;height:${C.H}px`; document.body.appendChild(im);
  im.decode().then(() => {
    const k = im.naturalWidth / C.W;
    const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(im, 0, 0);
    const auto = (x, y, w, h) => {
      const X = Math.round(x * k), Y = Math.round(y * k), Wd = Math.max(2, Math.round(w * k)), Hd = Math.max(2, Math.round(h * k));
      const px = [];
      const lire = (a, b, c, d) => { const v = ctx.getImageData(a, b, c, d).data; for (let i = 0; i < v.length; i += 4) px.push([v[i], v[i + 1], v[i + 2]]); };
      lire(X, Y, Wd, 1); lire(X, Y + Hd - 1, Wd, 1); lire(X, Y, 1, Hd); lire(X + Wd - 1, Y, 1, Hd);
      const med = j => { const t = px.map(p => p[j]).sort((a, b) => a - b); return t[t.length >> 1]; };
      return `rgb(${med(0)},${med(1)},${med(2)})`;
    };
    (C.masques || []).forEach(([x, y, w, h, c]) => {
      const d = document.createElement('div');
      d.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${!c || c === 'auto' ? auto(x, y, w, h) : c}`;
      document.body.appendChild(d);
    });
    window.__debord = [];
    (C.blocs || []).forEach(([x, yb, w, html, s, c, p, a, lh, e], i) => {
      const d = document.createElement('div');
      d.style.cssText = `position:absolute;left:${x}px;top:0;width:${w}px;font-size:${s}px;line-height:${lh || Math.round(s * 1.4)}px;color:${c};font-weight:${p || 400};text-align:${a || 'left'};letter-spacing:${e || 0}px;white-space:normal`;
      const r = document.createElement('span'); r.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      d.appendChild(r); d.insertAdjacentHTML('beforeend', html);
      document.body.appendChild(d);
      d.style.top = (yb - r.offsetTop) + 'px';
      // contrôle de débordement : largeur réelle du contenu
      const rg = document.createRange(); rg.selectNodeContents(d); const b = rg.getBoundingClientRect();
      if (b.right > x + w + 0.5 || b.left < x - 0.5) window.__debord.push(i + ' ' + html.slice(0, 40));
      d.dataset.lignes = Math.round(d.offsetHeight / (lh || Math.round(s * 1.4)));
      window.__lignes = (window.__lignes || []).concat([[i, d.dataset.lignes, html.slice(0, 30)]]);
    });
    window.__pret = true;
  });
})();
