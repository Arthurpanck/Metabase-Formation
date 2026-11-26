const { mb, carte, reglages, zoneReglages } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/progress-bar-elements.png';
(async () => {
  const card = await carte('Nombre de commandes (progression)', 'progress', { 'source-table': 2, aggregation: [['count']] }, { 'progress.goal': 30000 });
  const { page, fermer } = await reglages(card.id, null, { largeur: 1100, hauteur: 520, sansEntete: true });
  const z = await zoneReglages(page, 1100, 371);
  // annotations de l'original : « Résultat de la requête » et « Valeur de l'objectif »
  const vr = page.getByTestId('query-visualization-root');
  const vb = await vr.getByText('18,760', { exact: true }).first().boundingBox();
  const gb = await vr.getByText(/Objectif/).first().boundingBox();
  await page.evaluate(([vb, gb]) => {
    const val = vb && { getBoundingClientRect: () => ({ left: vb.x, top: vb.y, bottom: vb.y + vb.height }) };
    const goal = gb && { getBoundingClientRect: () => ({ left: gb.x, top: gb.y, bottom: gb.y + gb.height }) };
    const svgns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(svgns, 'svg');
    Object.assign(s.style, { position: 'fixed', left: '0', top: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '9999', overflow: 'visible' });
    const bleu = '#509EE3';
    function lab(x, y, t, anchor) { const e = document.createElementNS(svgns, 'text'); e.setAttribute('x', x); e.setAttribute('y', y); e.setAttribute('fill', bleu);
      e.setAttribute('font-family', 'Lato, sans-serif'); e.setAttribute('font-size', '14'); e.setAttribute('font-weight', '700'); e.setAttribute('text-anchor', anchor); e.textContent = t; s.appendChild(e); }
    function fl(x1, y1, x2, y2) { const l = document.createElementNS(svgns, 'line'); Object.entries({ x1, y1, x2, y2, stroke: bleu, 'stroke-width': 1 }).forEach(([k, v]) => l.setAttribute(k, v)); s.appendChild(l);
      const a = Math.atan2(y2 - y1, x2 - x1), L = 6; const p = document.createElementNS(svgns, 'polyline');
      p.setAttribute('points', `${x2 - L * Math.cos(a - 0.5)},${y2 - L * Math.sin(a - 0.5)} ${x2},${y2} ${x2 - L * Math.cos(a + 0.5)},${y2 - L * Math.sin(a + 0.5)}`);
      p.setAttribute('fill', 'none'); p.setAttribute('stroke', bleu); s.appendChild(p); }
    if (val) { const b = val.getBoundingClientRect(); lab(b.left - 90, b.top - 52, 'Résultat de la requête', 'end'); fl(b.left - 85, b.top - 48, b.left - 8, b.top - 8); }
    if (goal) { const b = goal.getBoundingClientRect(); lab(b.left - 30, b.bottom + 42, 'Valeur de l’objectif', 'end'); fl(b.left - 28, b.bottom + 30, b.left + 6, b.bottom + 6); }
    document.body.appendChild(s);
  }, [vb, gb]);
  console.log(z, vb, gb); await page.screenshot({ path: '/tmp/images_fr/lot03_explore.png' });
  await mb.capturer(page, z, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
