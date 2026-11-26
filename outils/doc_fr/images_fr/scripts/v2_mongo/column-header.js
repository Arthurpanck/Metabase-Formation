const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/mongodb/column-header.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1412, hauteur: 775 });
  const q = { dataset_query: { database: 3, type: 'query', query: { 'source-table': 27 } }, display: 'table', visualization_settings: {} };
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 5000);
  const nav = page.getByTestId('main-navbar-root');
  if (await nav.isVisible().catch(() => false)) { await page.getByTestId('sidebar-toggle').click().catch(() => {}); await page.waitForTimeout(800); }
  // défiler la table jusqu'à la colonne Rated, comme l'original (colonnes virtualisées : on avance par pas)
  let dx = 0; await page.mouse.move(700, 450);
  for (let i = 0; i < 60; i++) {
    const r = page.getByText('Rated', { exact: true }).first();
    const bb = await r.boundingBox().catch(() => null);
    if (bb && bb.x < 1300) { for (let k = 0; k < 5; k++) { await page.waitForTimeout(700); const b2 = await r.boundingBox(); dx = b2.x; if (Math.abs(b2.x - 150) < 6) break; await page.mouse.wheel(b2.x - 150, 0); } break; }
    await page.mouse.wheel(500, 0); await page.waitForTimeout(400);
  }
  console.log('scroll', dx); await page.waitForTimeout(1500);
  await page.getByText('Rated', { exact: true }).first().click(); await page.waitForTimeout(1200);
  await page.getByText('Filtrer par cette colonne').click(); await mb.attendre(page, 1500);
  const pop = page.locator('[data-position]').last();
  for (const v of ['M', 'PG']) await pop.getByRole('checkbox', { name: v, exact: true }).check().catch(e => console.log('case', v, e.message));
  await page.waitForTimeout(500);
  // faire défiler la liste pour que « M » soit en haut, comme l'original
  await pop.evaluate(p => { const cb = [...p.querySelectorAll('label')].find(l => l.textContent.trim() === 'M'); if (!cb) return;
    let s = cb.parentElement; while (s && s.scrollHeight <= s.clientHeight + 2) s = s.parentElement; if (s) s.scrollTop += cb.getBoundingClientRect().top - s.getBoundingClientRect().top - 8; });
  await page.waitForTimeout(600);
  if (process.argv[2] === 'voir') { await page.screenshot({ path: mb.TMP + '/ch2.png' }); console.log(await pop.innerText()); await fermer(); return; }
  const pb = await pop.boundingBox(); const hb = await page.getByTestId('qb-header').boundingBox();
  await mb.capturer(page, { x: Math.max(0, pb.x - 46), y: hb.y + 4, width: pb.width + 46 + 40, height: pb.y + pb.height + 12 - hb.y - 4 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
