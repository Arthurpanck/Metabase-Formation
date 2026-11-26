// Gabarit « grande infographie (lot a) » : l'original anglais en fond ; chaque libellé est repéré automatiquement dans une
// zone (boîte de l'encre, ligne de base, hauteur des capitales → corps, couleur de l'encre et du fond), masqué au fond
// relevé, puis réécrit en français en SVG, réduit si besoin pour tenir dans la largeur de la zone.
// window.CFG = { img, W, H, L: [[x0, y0, x1, y1, 'texte', {opts}], ...], svg: '<svg en plus, sous les textes>' }
// opts : p poids (400/700/900), a ancre ('start' = bord gauche de l'encre, 'middle' = centre, 'end' = bord droit),
//   t corps imposé, k facteur sur le corps mesuré, max largeur max (défaut : largeur de la zone), c couleur, fond couleur
//   du masque, f police, dx/dy décalages, pad marge du masque, seuil d'encre, x abscisse imposée, b ligne de base imposée,
//   fond 'moy' = moyenne des pixels hors encre (fonds texturés), e espacement des lettres, nl interligne (le texte peut contenir \n), m masque supplémentaire [x,y,w,h], r rotation (°).
// Le texte peut contenir des <tspan> (ex. '<tspan font-weight="700">Question :</tspan> …').
(function () {
  const C = window.CFG, ns = 'http://www.w3.org/2000/svg';
  window.__pret = false;
  document.body.style.cssText = `margin:0;overflow:hidden;width:${C.W}px;height:${C.H}px;position:relative`;
  const im = new Image(); im.src = 'file:///home/user/originaux_en/' + C.img;
  im.style.cssText = `position:absolute;left:0;top:0;width:${C.W}px;height:${C.H}px`; document.body.appendChild(im);
  const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('width', C.W); svg.setAttribute('height', C.H);
  svg.setAttribute('style', 'position:absolute;left:0;top:0'); document.body.appendChild(svg);
  const hex = v => '#' + v.map(n => Math.round(n).toString(16).padStart(2, '0')).join('');
  im.decode().then(() => Promise.all(['400', '700', '900'].map(w => document.fonts.load(`${w} 20px LatoL`, 'Aaéœ’')))).then(() => document.fonts.ready).then(() => {
    const cv = document.createElement('canvas'); cv.width = C.W; cv.height = C.H;
    const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(im, 0, 0, C.W, C.H);
    const mesures = [];
    let masques = '', textes = '';
    window.__mesures = mesures;
    C.L.forEach(([x0, y0, x1, y1, txt, o = {}], i) => {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      const w = x1 - x0, h = y1 - y0, d = ctx.getImageData(x0, y0, w, h).data;
      const hist = new Map(); let best = 0, bk = 0;
      for (let k = 0; k < d.length; k += 4) { const q = (d[k] >> 3) << 10 | (d[k + 1] >> 3) << 5 | (d[k + 2] >> 3); const n = (hist.get(q) || 0) + 1; hist.set(q, n); if (n > best) { best = n; bk = q; } }
      let bg = [0, 0, 0], nb = 0;
      for (let k = 0; k < d.length; k += 4) { const q = (d[k] >> 3) << 10 | (d[k + 1] >> 3) << 5 | (d[k + 2] >> 3); if (q === bk) { bg[0] += d[k]; bg[1] += d[k + 1]; bg[2] += d[k + 2]; nb++; } }
      bg = bg.map(v => v / nb);
      const seuil = o.seuil || 90, rows = new Array(h).fill(0);
      let ax0 = 1e9, ax1 = -1, ay0 = 1e9, ay1 = -1; const enc = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const k = (y * w + x) * 4, dd = Math.abs(d[k] - bg[0]) + Math.abs(d[k + 1] - bg[1]) + Math.abs(d[k + 2] - bg[2]);
        if (dd > seuil) { rows[y]++; if (x < ax0) ax0 = x; if (x > ax1) ax1 = x; if (y < ay0) ay0 = y; if (y > ay1) ay1 = y; enc.push([dd, d[k], d[k + 1], d[k + 2]]); }
      }
      if (ax1 < 0) {   // ligne ajoutée (aucun texte anglais à cet endroit) : corps, couleur et ligne de base imposés
        if (!o.t || o.b == null) { mesures.push({ i, txt, erreur: 'pas d’encre' }); return; }
        textes += `<text data-i="${i}" data-max="${o.max || w}" x="${o.x ?? x0}" y="${o.b}" font-family="${o.f || 'LatoL'}" font-size="${o.t}" fill="${o.c || '#000'}" font-weight="${o.p || 400}" text-anchor="${o.a || 'start'}">${txt}</text>`;
        return;
      }
      const mx = Math.max(...rows); let base = ay1; while (base > ay0 && rows[base] <= 0.25 * mx) base--;
      enc.sort((a, b) => b[0] - a[0]); const top = enc.slice(0, Math.max(1, Math.round(enc.length * 0.3)));
      const col = [1, 2, 3].map(j => top.reduce((s, e) => s + e[j], 0) / top.length);
      const cap = o.r ? ax1 - ax0 + 1 : base - ay0 + 1;
      const taille = o.t || (cap / 0.7165) * (o.k || 1);
      const pad = o.pad ?? Math.max(3, Math.round(taille * 0.15));
      let fond = o.fond || hex(bg);
      if (o.fond === 'moy') { const m = [0, 0, 0]; let n = 0; for (let k = 0; k < d.length; k += 4) { const dd = Math.abs(d[k] - bg[0]) + Math.abs(d[k + 1] - bg[1]) + Math.abs(d[k + 2] - bg[2]); if (dd < seuil / 3) { m[0] += d[k]; m[1] += d[k + 1]; m[2] += d[k + 2]; n++; } } fond = hex(m.map(v => v / n)); }
      const coul = o.c || hex(col);
      const X0 = x0 + ax0, X1 = x0 + ax1, B = o.b ?? (y0 + base);
      masques += `<rect x="${X0 - pad}" y="${y0 + ay0 - pad}" width="${ax1 - ax0 + 1 + 2 * pad}" height="${ay1 - ay0 + 1 + 2 * pad}" fill="${fond}"/>`;
      if (o.m) masques += `<rect x="${o.m[0]}" y="${o.m[1]}" width="${o.m[2]}" height="${o.m[3]}" fill="${fond}"/>`;
      const a = o.a || 'start';
      let X = (o.x ?? (a === 'middle' ? (X0 + X1) / 2 : a === 'end' ? X1 : X0)) + (o.dx || 0);
      let Y = B + (o.dy || 0), tr = '';
      if (o.r) { const cx = (X0 + X1) / 2, cy = y0 + (ay0 + ay1) / 2; tr = ` transform="rotate(${o.r} ${cx} ${cy})"`; X = cx; Y = cy + taille * 0.36; }
      const lignes = String(txt).split('\n');
      lignes.forEach((l, j) => {
        textes += `<text data-i="${i}" data-max="${o.max || (o.r ? h : w)}"${o.icone ? ` data-icone="${o.icone.join(',')}" data-cx="${o.cx ?? (o.icone[0] + X1) / 2}"` : ''}${o.colle ? ` data-colle="${o.colle.slice(0, 5).join(',')}" data-suite="${o.colle[5] || ''}"` : ''} x="${X}" y="${Y + j * taille * (o.nl || 1.25)}"${tr} font-family="${o.f || 'LatoL'}" font-size="${taille.toFixed(2)}" fill="${coul}" font-weight="${o.p || 400}" text-anchor="${o.r ? 'middle' : a}" letter-spacing="${o.e || 0}">${l}</text>`;
      });
      mesures.push({ i, txt, x: X0, y: y0 + ay0, w: ax1 - ax0 + 1, h: ay1 - ay0 + 1, base: y0 + base, taille: +taille.toFixed(1), coul, fond });
    });
    svg.innerHTML = masques + (C.svg || '') + textes;
    svg.querySelectorAll('text').forEach(t => {
      const r = t.getBoundingClientRect(), max = +t.dataset.max, lw = Math.max(t.getComputedTextLength(), t.getAttribute('transform') ? r.height : r.width);
      if (lw > max) { t.setAttribute('font-size', (+t.getAttribute('font-size') * max / lw).toFixed(2)); t.dataset.reduit = (max / lw).toFixed(2); }
    });
    // o.icone = [sx, sy, w, h, écart] : morceau de l'original (icône) recopié devant le texte, l'ensemble centré sur o.cx ;
    // o.colle = [sx, sy, w, h, écart, 'suite', écart2] : morceau recopié juste après le texte, puis la suite du texte.
    const copie = (sx, sy, w, h, x, y) => { const e = document.createElementNS(ns, 'svg'); [['x', x], ['y', y], ['width', w], ['height', h], ['viewBox', `${sx} ${sy} ${w} ${h}`]].forEach(([k, v]) => e.setAttribute(k, v));
      const im2 = document.createElementNS(ns, 'image'); im2.setAttribute('href', im.src); im2.setAttribute('width', C.W); im2.setAttribute('height', C.H); e.appendChild(im2); svg.appendChild(e); };
    svg.querySelectorAll('text[data-icone]').forEach(t => {
      const [sx, sy, w, h, g] = t.dataset.icone.split(',').map(Number), lw = t.getComputedTextLength(), x0 = +t.dataset.cx - (w + g + lw) / 2;
      copie(sx, sy, w, h, x0, sy); t.setAttribute('text-anchor', 'start'); t.setAttribute('x', x0 + w + g);
    });
    svg.querySelectorAll('text[data-colle]').forEach(t => {
      const [sx, sy, w, h, g] = t.dataset.colle.split(',').map(Number), xe = t.getBBox().x + t.getBBox().width;
      copie(sx, sy, w, h, xe + g, sy);
      if (t.dataset.suite) { const u = t.cloneNode(); u.removeAttribute('data-colle'); u.textContent = t.dataset.suite; u.setAttribute('x', xe + g + w + g); u.setAttribute('text-anchor', 'start'); svg.appendChild(u); }
    });
    window.__reduits = [...svg.querySelectorAll('text[data-reduit]')].map(t => [t.dataset.i, t.textContent, t.dataset.reduit]);
    window.__pret = true;
  });
})();
