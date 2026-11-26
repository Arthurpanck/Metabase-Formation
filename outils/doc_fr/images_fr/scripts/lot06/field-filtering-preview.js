const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/field-filtering-preview.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1500, hauteur: 1100 });
  await page.goto(mb.url('/data-studio/data/database/1/schema/1:/table/3/field/18')); await mb.attendre(page, 2000);
  const t = await page.getByText('Paramètres du champ').boundingBox();
  const btns = await page.locator('button').all();
  const cands = [];
  for (const b of btns) { const bb = await b.boundingBox().catch(() => null); if (bb && Math.abs(bb.y + bb.height / 2 - t.y - t.height / 2) < 15 && bb.x > t.x) cands.push([bb.x, b, await b.getAttribute('aria-label')]); }
  cands.sort((a, b) => a[0] - b[0]); console.log(cands.map(c => c[2]));
  await cands[0][1].click(); await mb.attendre(page, 1500);
  await page.getByRole('radio', { name: 'Filtrage' }).click({ force: true }).catch(() => page.getByText('Filtrage', { exact: true }).last().click());
  await mb.attendre(page, 1500);
  await page.mouse.move(5, 1095);
  const d = await page.getByText('Détails du champ').boundingBox();
  await mb.capturer(page, { x: d.x - 34, y: 0, width: 1500 - d.x + 34, height: 1100 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
