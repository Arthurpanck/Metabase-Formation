// Calendrier de semaines (week-iso, week-us, week-instance, group-by-week-of-year). Coordonnées en pixels de l'original.
// window.CFG = { W, cols:[[jour, date, couleur]], gauche:couleur, droite:couleur, segs:[[x0,x1,clé]], debut:{x, label:x, coude:bool}, pastilles:[[x,texte,clé]] }
(function () {
  const C = window.CFG, H = 1164, X0 = 179, X1 = C.W - 179;
  const FOND = { j: '#FEF9E6', b: '#EEF6FC', v: '#E6F1DA', B: '#E4ECFB' };
  const LIGNE = { j: '#F9CB39', b: '#8FC1ED', v: '#C4DEA9' };
  const POINT = { j: '#F9CB39', b: '#509EE3', v: '#C0DCA3' };
  const GRIS = '#5A6072', BORD = '#C6C9D2';
  const css = `body{margin:0;background:#FAFBFE;width:${C.W}px;height:${H}px;overflow:hidden;font-family:LatoL,sans-serif;position:relative}
  .bande{position:absolute;top:318px;height:73px}
  .an{position:absolute;top:342px;font:700 22px/26px LatoL;letter-spacing:2.2px;color:${GRIS}}
  table{position:absolute;left:${X0}px;top:391px;border-collapse:separate;border-spacing:0;border:2px solid ${BORD};border-radius:48px;overflow:hidden;
    box-shadow:0 2px 0 rgba(40,50,80,.09),0 4px 6px rgba(40,50,80,.05)}
  td{height:126px;padding:0 0 0 32px;font:400 48px/1 LatoL;color:#000;border-right:2px solid ${BORD};border-bottom:2px solid ${BORD};box-sizing:border-box;white-space:nowrap}
  tr:last-child td{border-bottom:0} td:last-child{border-right:0}
  td.e{padding:0;text-align:center}
  td sup{font-size:.6em;vertical-align:.7em;line-height:0}
  .pill{position:absolute;top:906px;height:78px;border-radius:39px;background:#fff;box-shadow:0 2px 0 rgba(40,50,80,.09),0 4px 5px rgba(40,50,80,.05);
    font:700 22px/78px LatoL;letter-spacing:2.2px;color:${GRIS};padding:0 46px 0 48px;transform:translateX(-50%);white-space:nowrap}
  .deb{position:absolute;top:926px;font:700 22px/38px LatoL;letter-spacing:2.2px;color:${GRIS};transform:translateX(-50%);white-space:nowrap}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const div = (cls, style, html) => { const d = document.createElement('div'); d.className = cls; d.setAttribute('style', style); d.innerHTML = html || ''; document.body.appendChild(d); return d; };
  const XD = 1003.5; // séparateur ancienne / nouvelle année
  div('bande', `left:${X0}px;width:${XD - X0}px;background:linear-gradient(90deg,rgba(239,246,252,0),#EFF6FC)`);
  div('bande', `left:${XD}px;width:${X1 - XD}px;background:linear-gradient(90deg,#E4ECFB,rgba(228,236,251,0))`);
  const a = div('an', '', C.ancien); a.style.left = (XD - 32) + 'px'; a.style.transform = 'translateX(-100%)';
  div('an', `left:${XD + 34}px`, C.nouveau);
  // tableau
  const t = document.createElement('table'); const r1 = t.insertRow(), r2 = t.insertRow();
  const cell = (r, txt, cls, w, coul) => { const c = r.insertCell(); c.innerHTML = txt; c.className = cls || ''; c.style.width = w + 'px'; c.style.background = FOND[coul]; c.style.minWidth = w + 'px'; c.style.maxWidth = w + 'px'; };
  cell(r1, '...', 'e', 96, C.gauche); cell(r2, '...', 'e', 96, C.gauche);
  C.cols.forEach(([j, d, k]) => { cell(r1, j, '', 364, k); cell(r2, d, '', 364, k); });
  cell(r1, '...', 'e', 94, C.droite); cell(r2, '...', 'e', 94, C.droite);
  document.body.appendChild(t);
  // dessin
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('width', C.W); svg.setAttribute('height', H);
  svg.setAttribute('style', 'position:absolute;left:0;top:0'); document.body.appendChild(svg);
  const el = (n, at) => { const e = document.createElementNS(ns, n); for (const k in at) e.setAttribute(k, at[k]); svg.appendChild(e); return e; };
  const YL = 778, dash = { 'stroke-width': 4, 'stroke-dasharray': '20 12', 'stroke-dashoffset': 8, fill: 'none' };
  // traits verticaux depuis le tableau (bords et début de semaine)
  const verts = [[X0 + 1.5, C.segs[0][2]], [X1 - 1.5, C.segs[C.segs.length - 1][2]]];
  C.segs.slice(1).forEach((s, i) => { if (Math.abs(s[0] - XD) > 2) verts.push([s[0], C.segs[i][2]]); });
  verts.forEach(([x, k]) => el('path', { d: `M${x} 680V${YL + 2}`, stroke: LIGNE[k], ...dash }));
  C.segs.forEach(([x0, x1, k]) => el('path', { d: `M${x0} ${YL}H${x1}`, stroke: LIGNE[k], ...dash }));
  el('path', { d: `M${XD} 318V${YL + 2}`, stroke: GRIS, ...dash });
  C.pastilles.forEach(([x, txt, k]) => {
    el('path', { d: `M${x} 790V906`, stroke: POINT[k], ...dash, 'stroke-dashoffset': -10 });
    el('circle', { cx: x, cy: YL - 0.5, r: 11, fill: POINT[k] });
    div('pill', `left:${x}px`, txt);
  });
  const D = C.debut;
  el('circle', { cx: D.x, cy: YL - 0.5, r: 11, fill: GRIS });
  const fl = { stroke: GRIS, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'butt' };
  if (D.coude) el('path', { d: `M${D.label} 906V866H${D.x}V826`, ...fl });
  else el('path', { d: `M${D.x} 906V826`, ...fl });
  el('path', { d: `M${D.x - 13} 839L${D.x} 826L${D.x + 13} 839`, ...fl, 'stroke-linejoin': 'miter' });
  div('deb', `left:${D.label}px`, D.texte);
})();
