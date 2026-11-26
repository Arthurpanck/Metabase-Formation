const { mb } = require('./_commun.js');
const LOC = 'docs/latest/data-modeling/semantic-layer/images/metric-definition.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1520, hauteur: 960 });
  await page.goto(mb.url('/metric/176/query'));
  await mb.attendre(page, 2500);
  const run = page.locator('button:has([aria-label="play icon"])').last();
  try { await run.click({ timeout: 4000 }); } catch { await page.keyboard.press('Control+Enter'); }
  await mb.attendre(page, 3000);
  const h = await page.evaluate(() => [...document.querySelectorAll('*')].filter(e => /resize/.test(getComputedStyle(e).cursor)).map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
  if (h.length) { const [x, y, w, hh] = h[h.length - 1]; await page.mouse.move(x + w / 2, y + hh / 2); await page.mouse.down(); await page.mouse.move(x + w / 2, y - 170, { steps: 10 }); await page.mouse.up(); await mb.attendre(page, 1500); }
  console.log(JSON.stringify(h).slice(0, 600));
  await page.mouse.move(1510, 950);
  const t = await page.getByText('Chiffre d’affaires', { exact: true }).last().boundingBox();
  await mb.capturer(page, { x: t.x - 46, y: t.y - 20, width: 1520 - (t.x - 46) - 20, height: 960 - (t.y - 20) - 10 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
