// Schémas « Development flow » (flowchart-sync-on / -off) : en-tête, légende, titres de cadres et pilules redessinés.
window.__pret = false;
(async function () {
  const on = window.VARIANTE === 'on';
  const img = `cdn.metabase.com/learn/images/git-workflow/flowchart-sync-${on ? 'on' : 'off'}.png`;
  const SRC = 'file:///home/user/originaux_en/' + img, W = 2740, H = 1758;
  await Promise.all(['700 47px LatoL', '400 31px LatoL', '400 29px LatoL', '700 36px LatoL', '700 21px LatoL', '400 27px LatoL'].map(f => document.fonts.load(f)));
  const cv = document.createElement('canvas').getContext('2d');
  const larg = (t, font, ls = 0) => { cv.font = font; return cv.measureText(t).width + ls * (t.length - 1); };
  const crop = (sx, sy, sw, sh, dx, dy, dw) => `<svg x="${dx}" y="${dy}" width="${dw || sw}" height="${sh}" viewBox="${sx} ${sy} ${sw} ${sh}" preserveAspectRatio="none"><image href="${SRC}" width="${W}" height="${H}"/></svg>`;
  const M = [], T = []; let svg = '<defs><filter id="om" x="-10%" y="-30%" width="120%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#2A4A6A" flood-opacity=".18"/></filter></defs>';
  // 1. en-tête : titre, interrupteur (copié de l'original), état de la synchro
  M.push([165, 135, 1010, 85, 'auto']);
  const titre = 'Flux de développement', wt = larg(titre, '700 47px LatoL');
  T.push([173, 193.5, titre, 47, '#1C2129', 700, 'start']);
  const xi = 173 + wt + 22; svg += crop(578, 138, 132, 82, xi, 138);
  const etat = on ? 'Synchro activée' : 'Synchro désactivée';
  T.push([xi + 132 + 10, 188.5, etat, 31, on ? '#4D99D8' : '#89909B', 400, 'start']);
  const finEtat = xi + 142 + larg(etat, '400 31px LatoL');
  // 2. légende, reconstruite à droite (bord droit d'origine 2565)
  const leg = ['Modèle de données', 'Collection officielle', 'Base de données d’application'].map(t => [t, larg(t, '400 29px LatoL')]);
  const tot = 21 + 3 * 115 + 3 * 18 + leg.reduce((a, l) => a + l[1], 0) + 2 * 44 + 29;
  const L0 = 2565 - tot;
  M.push([Math.min(L0, 1469) - 12, 92, 2580 - Math.min(L0, 1469) + 12, 175, 'auto']);
  svg += crop(1465, 95, 60, 168, L0 - 4, 95) + crop(1785, 95, 14, 168, L0 + 56, 95, 2541 - L0 - 56) + crop(2540, 95, 36, 168, 2540, 95);
  let x = L0 + 21; const icones = [1490, 1824, 2234];
  leg.forEach(([t, w], i) => { svg += crop(icones[i], 121, 115, 115, x, 121); x += 115 + 18; T.push([x, 188.5, t, 29, '#555F67', 400, 'start']); x += w + 44; });
  // 3. titres des cadres
  const t1 = 'Environnement de développement', t2 = 'Environnement de production';
  const s = Math.min(36, 36 * 560 / larg(t1, '700 36px LatoL'));
  M.push([300, 598, 540, 54, '#fff'], [478, 664, 186, 36, '#fff'], [1935, 598, 470, 54, '#fff']);
  T.push([570.5, 638.5, t1, s, '#1F2123', 700, 'middle'], [569.5, 691, 'Local ou cloud', 27, '#8D909A', 400, 'middle'], [2170.5, 638.5, t2, s, '#1F2123', 700, 'middle']);
  // 4. pilules
  const pil = (x0, y0, x1, y1, lignes, ancre) => {
    const w = Math.max(x1 - x0, Math.max(...lignes.map(l => larg(l, '700 21px LatoL', 2.2))) + 64);
    let nx0 = ancre === 'droite' ? x1 - w : ancre === 'gauche' ? x0 : (x0 + x1) / 2 - w / 2;
    M.push([Math.min(nx0, x0) - 6, y0 - 1, Math.max(nx0 + w, x1) - Math.min(nx0, x0) + 12, y1 - y0 + 13, 'auto']);
    const h = y1 - y0 + 1;
    svg += `<rect x="${nx0}" y="${y0}" width="${w}" height="${h}" rx="${Math.min(h / 2, 39)}" fill="#fff" filter="url(#om)"/>`;
    const cx = nx0 + w / 2, cy = (y0 + y1) / 2, n = lignes.length;
    lignes.forEach((l, i) => T.push([cx + 1.1, cy + 7.5 + (i - (n - 1) / 2) * 30, l, 21, '#4A4E5C', 700, 'middle', 2.2]));
  };
  if (on) { pil(751, 899, 910, 975, ['SYNCHRO'], 'gauche'); pil(469, 1510, 827, 1587, ['EXPORTER LA COLLECTION']); }
  else { pil(2352, 851, 2511, 935, ['SYNCHRO'], 'gauche'); pil(183, 994, 438, 1101, ['IMPORTER LE', 'MODÈLE DE DONNÉES'], 'droite'); pil(482, 1510, 838, 1587, ['EXPORTER LA COLLECTION']); }
  window.__infos = { finEtat, L0 };
  window.CFG = { img, W, H, masques: M, textes: T, svg };
  const sc = document.createElement('script'); sc.src = 'remplacer.js'; document.body.appendChild(sc);
})();
