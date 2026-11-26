const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/transform-edit-settings.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1340, hauteur: 900 });
  await page.goto(mb.url('/data-studio/transforms/1/settings')); await mb.attendre(page, 1500);
  await page.mouse.click(273, 36); await page.waitForTimeout(800);
  const h = await page.getByText('Produits avec avis').last().boundingBox();
  const fin = await page.getByText(/Traiter uniquement les nouvelles données|incrémentales pour/).first().boundingBox();
  const clip = { x: h.x - 40, y: h.y - 26, width: 1340 - 40 - (h.x - 40), height: fin.y + fin.height + 36 - (h.y - 26) };
  await mb.capturer(page, clip, LOC);
  console.log(clip, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
