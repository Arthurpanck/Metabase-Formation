// Gabarit « dessin d'origine + blocs de texte HTML » pour les grandes infographies (texte courant qui revient à la ligne).
// window.CFG = { img, W, H, police, couleur, taille, interligne,
//   masques: [[x, y, w, h, couleur|'auto']]   ('auto' = couleur dominante de la zone dans l'original),
//   blocs: [{ x, y (ligne de base de la 1re ligne), w, html, t (taille), lh (interligne px), max (lignes), p (poids),
//             c (couleur), a ('left'|'center'|'right'), num ('1.' : numéro en retrait suspendu), ind (retrait du texte après le numéro) }] }
// Chaque bloc est réduit par pas de 0,25 px (jusqu'à 85 %) tant qu'il dépasse `max` lignes ou sa largeur ; les réductions sont listées dans window.__reduits.
(function () {
  const C = window.CFG;
  document.body.style.cssText = `margin:0;overflow:hidden;width:${C.W}px;height:${C.H}px;position:relative`;
  const im = document.createElement('img'); im.src = 'file:///home/user/originaux_en/' + C.img;
  im.style.cssText = `position:absolute;left:0;top:0;width:${C.W}px;height:${C.H}px`; document.body.appendChild(im);
  window.__pret = false; window.__reduits = [];
  const metr = (t, p) => { const c = document.createElement('canvas').getContext('2d'); c.font = `${p} ${t}px ${C.police || 'LatoL'}`;
    const m = c.measureText('Hxg'); return [m.fontBoundingBoxAscent, m.fontBoundingBoxDescent]; };
  im.decode().then(() => Promise.all(['400','700','900'].map(w => document.fonts.load(`${w} 20px ${C.police || 'LatoL'}`, 'AéÉàœ’ąĀ')))).then(() => document.fonts.ready).then(() => {
    const cv = document.createElement('canvas'), k = im.naturalWidth / C.W; cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(im, 0, 0);
    const dominante = (x, y, w, h) => { const d = ctx.getImageData(Math.round(x * k), Math.round(y * k), Math.round(w * k), Math.round(h * k)).data, n = {};
      let best = null; for (let i = 0; i < d.length; i += 16) { const s = d[i] + ',' + d[i + 1] + ',' + d[i + 2]; n[s] = (n[s] || 0) + 1; if (!best || n[s] > n[best]) best = s; }
      return `rgb(${best})`; };
    (C.masques || []).forEach(([x, y, w, h, c]) => { const m = document.createElement('div');
      m.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${c === 'auto' || !c ? dominante(x, y, w, h) : c}`; document.body.appendChild(m); });
    (C.blocs || []).forEach((b, i) => {
      const p = b.p || 400, lh = b.lh || C.interligne || 30, t0 = b.t || C.taille || 20, ind = b.num ? (b.ind || 21) : 0;
      const e = document.createElement('div'); document.body.appendChild(e);
      const poser = t => { const [a, d] = metr(t, p);
        e.style.cssText = `position:absolute;left:${b.x}px;top:${b.y - (lh - a - d) / 2 - a}px;width:${b.w}px;font:${p} ${t}px/${lh}px ${C.police || 'LatoL'};color:${b.c || C.couleur || '#000'};text-align:${b.a || 'left'};${b.nowrap ? 'white-space:nowrap;' : ''}padding-left:${ind}px;box-sizing:border-box`;
        e.innerHTML = (b.num ? `<span style="position:absolute;left:0">${b.num}</span>` : '') + b.html; };
      let t = t0; poser(t);
      const trop = () => Math.round(e.getBoundingClientRect().height / lh) > (b.max || 1) || e.scrollWidth > b.w + 0.5 ||
        [...e.querySelectorAll('*')].concat([e]).some(n => n.getBoundingClientRect && false);
      const largeur = () => { if (!b.nowrap) return false; const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width > b.w - ind + 0.5; };
      while ((trop() || largeur()) && t > t0 * 0.85) { t -= 0.25; poser(t); }
      if (t !== t0) window.__reduits.push(`${i}:${(b.html || '').replace(/<[^>]+>/g, '').slice(0, 30)} ${t0}→${t}`);
      if (trop() || largeur()) window.__reduits.push(`DEBORDE ${i}:${b.html.slice(0, 40)}`);
    });
    window.__pret = true;
  });
})();
