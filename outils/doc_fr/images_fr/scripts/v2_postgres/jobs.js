const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/jobs.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1130, hauteur: 1100 });
  await page.goto(mb.url('/data-studio/transforms/jobs/5')); await mb.attendre(page, 2000);
  await page.mouse.click(273, 36); await page.waitForTimeout(800);
  console.log(page.url());
  await page.screenshot({ path: '/tmp/images_fr/v2p_jb0.png' });
  const lig = await page.getByRole('row').last().boundingBox().catch(() => null);
  const fil = await page.getByText('Transformation des données').first().boundingBox();
  const clip = { x: fil.x - 26, y: 0, width: 1130 - 40 - (fil.x - 26) + 12, height: (lig ? lig.y + lig.height + 6 : 1000) };
  await mb.capturer(page, clip, LOC);
  console.log(clip, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
