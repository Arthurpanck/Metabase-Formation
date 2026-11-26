const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/jobs-schedule.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1130, hauteur: 1100 });
  await page.goto(mb.url('/data-studio/transforms/jobs/6')); await mb.attendre(page, 2000);
  await page.mouse.click(273, 36); await page.waitForTimeout(800);
  console.log(page.url());
  await page.screenshot({ path: '/tmp/images_fr/v2p_js0.png' });
  const lig = await page.getByRole('row').last().boundingBox().catch(() => null);
  const fil0 = await page.getByText('Transformation des données').first().boundingBox(); const titre = await page.getByText('ETL analyse produit').last().boundingBox(); const fil = { x: fil0.x };
  const clip = { x: fil.x - 26, y: titre.y - 26, width: 1130 - 40 - (fil.x - 26) + 12, height: -(titre.y - 26) + (await page.getByPlaceholder('Ajouter des tags').boundingBox()).y + 84 };
  await mb.capturer(page, clip, LOC);
  console.log(clip, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
