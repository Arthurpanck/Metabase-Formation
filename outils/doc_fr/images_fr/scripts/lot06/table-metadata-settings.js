const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/table-metadata-settings.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1636, hauteur: 1118 });
  await page.goto(mb.url('/data-studio/data/database/1/schema/1:/table/3/field/18')); await mb.attendre(page, 2000);
  const t = await page.getByText('Paramètres du champ').boundingBox();
  const btns = await page.locator('button').all();
  const cands = [];
  for (const b of btns) { const bb = await b.boundingBox().catch(() => null); if (bb && Math.abs(bb.y + bb.height / 2 - t.y - t.height / 2) < 15 && bb.x > t.x) cands.push([bb.x, b, await b.getAttribute('aria-label')]); }
  cands.sort((a, b) => a[0] - b[0]); console.log(cands.map(c => c[2]));
  await cands[0][1].click(); await mb.attendre(page, 1500);
  await page.mouse.move(5, 1110);
  const fermerNav = page.getByLabel(/Fermer la barre latérale/); if (await fermerNav.count()) { await fermerNav.click(); await mb.attendre(page, 1200); } await page.mouse.move(5, 1110);
  await page.evaluate(() => { for (const e of document.querySelectorAll('[data-testid=table-picker] *, [data-testid=table-picker]')) if (e.scrollLeft > 0) e.scrollLeft = 0; });
  await page.waitForTimeout(400);
  const dt = await page.getByText('Détails de la table').first().boundingBox();
  await mb.capturer(page, { x: dt.x - 34, y: 0, width: 1636 - dt.x + 34, height: 1118 }, LOC);
  console.log(mb.comparer(LOC));
  await page.getByLabel(/Ouvrir la barre latérale/).click(); await page.waitForTimeout(1500); // remet la barre latérale du studio comme avant
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
