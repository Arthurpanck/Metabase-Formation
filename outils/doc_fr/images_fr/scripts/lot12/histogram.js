const { mb, carte } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/guide-to-charts/histogram.png';
(async () => {
  const c = await carte('Commandes par prix du produit', 'bar', { 'source-table': 2, aggregation: [['count']],
    breakout: [['field', 44, { 'source-field': 14, binning: { strategy: 'default' } }]] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1260, hauteur: 700 });
  await page.goto(mb.url(`/question/${c.id}`)); await mb.attendre(page, 2000);
  const v = await page.getByTestId('visualization-root').boundingBox();
  // survol de la 4e barre (50 – 62,5)
  const barres = await page.evaluate(() => [...document.querySelectorAll('[data-testid="visualization-root"] svg path')]
    .map(p => p.getBoundingClientRect()).filter(r => r.width > 20 && r.height > 20 && r.width < 300).map(r => ({ x: r.x, y: r.y, w: r.width, h: r.height })));
  barres.sort((a, b) => a.x - b.x); console.log(barres.length);
  const b = barres[3]; await page.mouse.move(b.x + b.w / 2, b.y + b.h / 2); await page.waitForTimeout(700);
  await mb.capturer(page, { x: v.x, y: v.y, width: v.width, height: v.height }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
