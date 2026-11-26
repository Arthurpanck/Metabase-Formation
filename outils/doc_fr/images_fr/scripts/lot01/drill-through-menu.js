const { mb, P, carte } = require('./commun.js');
const LOC = P + 'drill-through-menu.png';
(async () => {
  const c = await carte('Comptes par mois', { 'source-table': 6, aggregation: [['count']], breakout: [['field', 31, { 'temporal-unit': 'month' }]] }, 'bar');
  const { page, fermer } = await mb.ouvrir({ largeur: 1040, hauteur: 860 });
  await page.goto(mb.url(`/question/${c.id}`)); await mb.attendre(page, 1500);
  const v = await page.getByTestId('query-visualization-root').boundingBox();
  const bars = page.locator('[data-testid="query-visualization-root"] path[d]').filter({ visible: true });
  // clic sur une barre vers 45 % de la largeur
  const cands = await page.evaluate(() => [...document.querySelectorAll('[data-testid="query-visualization-root"] svg path')].map(p => p.getBoundingClientRect()).filter(r => r.width > 2 && r.width < 12 && r.height > 20).map(r => ({ x: r.x + r.width / 2, y: r.y + r.height - 8, h: r.height })));
  console.log(cands.length);
  const cible = cands.filter(c => c.x > v.x + v.width * 0.44 && c.x < v.x + v.width * 0.5).sort((a, b) => b.h - a.h)[0] || { x: v.x + v.width * 0.45, y: v.y + v.height * 0.8 };
  await page.mouse.click(cible.x, cible.y); await page.waitForTimeout(1200);
  await page.screenshot({ path: '/tmp/images_fr/l01_dbg.png' });
  const pop = page.locator('[data-position]').filter({ visible: true }).last();
  console.log(await pop.innerText().catch(() => 'pas de popover'));
  await mb.capturer(page, { x: v.x, y: v.y, width: 1030, height: Math.min(714, v.height) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
