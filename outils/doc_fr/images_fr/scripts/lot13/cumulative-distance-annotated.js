// learn cumulative-charts : distance de course cumulée sur ~6 mois (données synthétiques en SQL), annotée
// « Croissance rapide » / « Croissance lente » comme l'original (calque SVG injecté).
const mb = require('../../mb.js');
const { carte, COLL } = require('./_commun.js');
const LOC = 'cdn.metabase.com/learn/images/data-visualization/cumulative-distance-annotated.webp';
const SQL = `with recursive j(n) as (select 1 union all select n + 1 from j where n < 180),
 a as (select n, ((n * 2654435761) % 1000) / 1000.0 as r, ((n * 40503) % 997) / 997.0 as r2 from j)
select n as "Jour", '2025' as "Annee",
  case when n <= 85 then (case when r < 0.6 then round(3 + 4.5 * r2, 1) else 0 end)
       when n <= 115 then (case when r < 0.08 then round(1 + 2 * r2, 1) else 0 end)
       else (case when r < 0.3 then round(1.5 + 2.5 * r2, 1) else 0 end) end as "Distance_mi"
from a order by n`;
(async () => {
  const src = await carte('Courses (données d’exemple)', { display: 'table', dataset_query: { database: 1, type: 'native', native: { query: SQL } } });
  const f = (n, t) => ['field', n, { 'base-type': t }];
  const c = await carte('Distance cumulée par année', { display: 'line',
    dataset_query: { database: 1, type: 'query', query: { 'source-table': `card__${src.id}`,
      aggregation: [['cum-sum', f('Distance_mi', 'type/Float')]], breakout: [f('Annee', 'type/Text'), f('Jour', 'type/Integer')] } },
    visualization_settings: { 'graph.dimensions': ['Jour', 'Annee'], 'graph.metrics': ['sum'], 'graph.x_axis.scale': 'linear', 'graph.x_axis.labels_enabled': false,
      series_settings: { 2025: { color: '#F08B37', 'line.marker_enabled': false } } } });
  const dashs = (await mb.api('GET', `/collection/${COLL}/items?models=dashboard`)).data;
  const d = dashs.find(x => x.name === 'Distance cumulée') || await mb.api('POST', '/dashboard', { name: 'Distance cumulée', collection_id: COLL });
  await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: [{ id: -1, card_id: c.id, row: 0, col: 0, size_x: 19, size_y: 10, parameter_mappings: [], visualization_settings: {} }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1130, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 2500);
  await page.waitForFunction(() => document.querySelectorAll('[data-testid="dashcard"] svg path').length > 5, null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1000);
  if (process.argv[2] === 'brut') { await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/l13/v.png' }); await fermer(); return; }
  const carteB = page.getByTestId('dashcard').first();
  // annotations : positions relatives au tracé (zone de l'axe), calculées depuis la courbe SVG
  const info = await page.evaluate(() => {
    const card = document.querySelector('[data-testid="dashcard"]');
    const path = [...card.querySelectorAll('svg path')].filter(p => (p.getAttribute('stroke') || '').toLowerCase() === '#f08b37')
      .sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0];
    const cb = card.getBoundingClientRect(), pb = path.getBoundingClientRect();
    const VMAX = 335;   // dernière valeur cumulée (haut de la courbe)
    const X = j => pb.left + (j - 1) / 179 * pb.width, Y = v => pb.bottom - v / VMAX * pb.height;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const ligne = (j1, v1, j2, v2) => `<line x1="${X(j1)}" y1="${Y(v1)}" x2="${X(j2)}" y2="${Y(v2)}" stroke="#777" stroke-width="3" stroke-dasharray="3 5" stroke-linecap="round"/>`;
    const angle = (j1, v1, j2, v2) => Math.atan2(Y(v2) - Y(v1), X(j2) - X(j1)) * 180 / Math.PI;
    const texte = (j, v, ang, t) => `<text x="${X(j)}" y="${Y(v)}" transform="rotate(${ang} ${X(j)} ${Y(v)})" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#111">${t}</text>`;
    const r = [-8, -27, 88, 295], l = [78, 270, 176, 324];
    svg.innerHTML = ligne(...r) + ligne(...l) + texte(22, 105, angle(...r), 'Croissance rapide') + texte(112, 300, angle(...l), 'Croissance lente');
    // la CSP de Metabase ignore les attributs style="" : passer par element.style (CSSOM)
    svg.setAttribute('width', innerWidth); svg.setAttribute('height', innerHeight);
    Object.assign(svg.style, { position: 'fixed', left: '0', top: '0', pointerEvents: 'none', zIndex: '2147483647' });
    document.body.appendChild(svg);
    return JSON.stringify({ n: card.querySelectorAll('svg path').length, strokes: [...new Set([...card.querySelectorAll('svg path')].map(p => p.getAttribute('stroke')))], pb });
  });
  console.log(info);
  if (process.argv[2] === 'voir') await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/l13/v.png' });
  else { await mb.capturer(page, carteB, LOC); console.log(mb.comparer(LOC)); }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
