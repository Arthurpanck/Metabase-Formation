const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/index-tab.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1180, hauteur: 700 });
  await page.goto(mb.url('/data-studio/transforms/1/indexes')); await mb.attendre(page, 2000);
  await page.mouse.click(273, 36); await page.waitForTimeout(800);
  await page.screenshot({ path: '/tmp/images_fr/v2p_it0.png' });
  const info = page.locator('main [aria-label*="info"], main svg[aria-label*="info"]').first();
  if (await info.count()) { await info.hover(); await page.waitForTimeout(800); }
  const fil = await page.getByText('Transformation des données').first().boundingBox();
  const lig = await page.getByRole('row').last().boundingBox();
  const clip = { x: fil.x - 26, y: 0, width: 1180 - 40 - (fil.x - 26) + 10, height: lig.y + lig.height + 45 };
  await mb.capturer(page, clip, LOC);
  console.log(clip, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
