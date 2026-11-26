const { mb, carte } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/map.png';
(async () => {
  const card = await carte('Personnes par État', 'map', { 'source-table': 1, aggregation: [['count']], breakout: [['field', 1, null]] },
    { 'map.type': 'region', 'map.region': 'us_states' });
  const { page, fermer } = await mb.ouvrir({ largeur: 860, hauteur: 600 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 2000);
  const viz = page.getByTestId('query-visualization-root');
  const co = viz.locator('path').filter({ hasNot: page.locator('x') });
  // survol du Colorado : on cherche le chemin dont le centre est vers 47 % / 45 % de la carte
  const svg = await viz.locator('svg').first().boundingBox();
  const pth = await viz.locator('path').evaluateAll(ps => ps.map(p => { const b = p.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }));
  // Colorado : rectangle presque carré au centre-ouest ; on prend le chemin dont le centre est le plus proche de 44 % / 45 % de la carte
  const cx = svg.x + svg.width * 0.40, cy = svg.y + svg.height * 0.47;
  pth.sort((a, b) => Math.hypot(a.x + a.w / 2 - cx, a.y + a.h / 2 - cy) - Math.hypot(b.x + b.w / 2 - cx, b.y + b.h / 2 - cy));
  await page.mouse.move(pth[0].x + pth[0].w / 2, pth[0].y + pth[0].h / 2); await page.waitForTimeout(900);
  await page.screenshot({ path: '/tmp/images_fr/lot03_explore.png' });
  const vb = await viz.boundingBox();
  await mb.capturer(page, { x: 20, y: svg.y - 20, width: 820, height: svg.height + 40 }, LOC);
  console.log(svg, vb, mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
