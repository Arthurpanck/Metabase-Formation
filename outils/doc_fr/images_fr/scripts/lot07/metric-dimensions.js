const { mb } = require('./_commun.js');
const LOC = 'docs/latest/data-modeling/semantic-layer/images/metric-dimensions.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1560, hauteur: 900 });
  await page.goto(mb.url('/metric/204/dimensions'));
  await mb.attendre(page, 2500);
  await page.getByRole('button', { name: 'Dimensions disponibles' }).click();
  await mb.attendre(page, 1500);
  await page.mouse.move(1550, 890);
  const t = await page.getByText('Commandes, somme de Total', { exact: true }).last().boundingBox();
  await mb.capturer(page, { x: t.x - 46, y: t.y - 20, width: 1560 - (t.x - 46) - 20, height: 640 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
