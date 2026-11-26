const { mb, LOT, tableauLies } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/field-values-linked-filters.png';
(async () => {
  const d = await tableauLies({ nomCarte: 'Nombre de personnes par mois', defState: ['CA'], display: 'line', breakout: [['field', 50, { 'temporal-unit': 'month' }]] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1114, hauteur: 800 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1500);
  await page.getByTestId('parameter-widget').filter({ hasText: 'City' }).click();
  await page.waitForTimeout(800);
  await page.keyboard.type('san', { delay: 80 });
  await mb.attendre(page, 1500);
  const f = await page.getByTestId('parameter-widget').first().boundingBox();
  await mb.capturer(page, { x: f.x - 14, y: f.y - 18, width: 1114, height: 498 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
