const { mb, P, notebook } = require('./commun.js');
const ids = require('./offset-ids.json');
const LOC = P + (process.env.ROLL ? 'rolling-average.png' : 'sum-of-totals-for-previous-period.png');
(async () => {
  const { page, fermer } = await notebook(process.env.ROLL ? ids.roll : ids.yoy, { largeur: process.env.ROLL ? 1060 : 960, hauteur: 900 });
  const pill = process.env.ROLL ? 'Moyenne glissante sur les 3 dernières périodes' : 'Période précédente';
  await page.getByTestId('aggregate-step').getByText(pill, { exact: true }).click();
  await page.waitForTimeout(1200);
  await page.mouse.move(5, 890);
  const h = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const pop = await page.getByRole('button', { name: 'Annuler' }).filter({ visible: true }).last().boundingBox();
  const W = (process.env.ROLL ? 1060 : 960) - (h.x - 12) - 4;
  await mb.capturer(page, { x: h.x - 12, y: h.y - 12, width: W, height: pop.y + pop.height + 16 - (h.y - 12) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
