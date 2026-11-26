const { mb, LOT, ecommerce } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/text-card-button.png';
(async () => {
  const d = await ecommerce();
  const { page, fermer } = await mb.ouvrir({ largeur: 1070, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 2000);
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.waitForTimeout(1000);
  await page.getByLabel('Ajouter un titre ou une zone de texte').hover();
  await page.waitForTimeout(800);
  await mb.capturer(page, { x: 0, y: 0, width: 1070, height: 487 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
