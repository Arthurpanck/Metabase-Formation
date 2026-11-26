const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/disable-all-jobs.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1150, hauteur: 600 });
  await page.goto(mb.url('/data-studio/transforms/jobs')); await mb.attendre(page, 2000);
  await page.mouse.click(273, 36); await page.waitForTimeout(800);
  const s = await page.getByPlaceholder('Rechercher...').boundingBox();
  // bouton « … » à droite de Nouveau
  const nv = await page.getByText('Nouveau', { exact: true }).boundingBox();
  await page.mouse.click(nv.x + nv.width + 50, nv.y + nv.height / 2); await page.waitForTimeout(800);
  await page.getByRole('menuitem').first().hover(); await page.waitForTimeout(500);
  const r2 = await page.getByRole('row').nth(2).boundingBox();
  const m = await page.getByRole('menu').boundingBox();
  const clip = { x: s.x - 26, y: 0, width: m.x + m.width + 4 - (s.x - 26), height: r2.y + 4 };
  await mb.capturer(page, clip, LOC);
  console.log(clip, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
