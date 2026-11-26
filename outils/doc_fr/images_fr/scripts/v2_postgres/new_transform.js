const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/new_transform.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1000, hauteur: 800 });
  await page.goto(mb.url('/data-studio/transforms')); await mb.attendre(page, 1500);
  await page.mouse.click(273, 36); await page.waitForTimeout(800);   // replier la barre latérale du Studio
  await page.getByText('Données d’abonnement').click(); await page.waitForTimeout(800);
  await page.getByText('Nouveau', { exact: true }).click(); await page.waitForTimeout(800);
  await page.screenshot({ path: '/tmp/images_fr/v2p_nt0.png' });
  const menu = page.getByRole('menu');
  console.log(await menu.innerText());
  await menu.getByText('Requête SQL').hover(); await page.waitForTimeout(500);
  const m = await menu.boundingBox();
  const s = await page.getByPlaceholder('Rechercher...').boundingBox();
  const clip = { x: s.x - 34, y: 10, width: m.x + m.width + 2 - (s.x - 34), height: m.y + m.height + 4 - 10 };
  console.log(clip);
  await mb.capturer(page, clip, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
