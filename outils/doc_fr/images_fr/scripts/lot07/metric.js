const { mb } = require('./_commun.js');
const LOC = 'docs/latest/data-modeling/semantic-layer/images/metric.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1540, hauteur: 900 });
  await page.goto(mb.url('/metric/204'));
  await mb.attendre(page, 5000);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/dbg.png' });
  const t = await page.getByText('Commandes, somme de Total', { exact: true }).last().boundingBox();
  await mb.capturer(page, { x: t.x - 46, y: t.y - 20, width: 1540 - (t.x - 46) - 10, height: 900 - (t.y - 20) - 10 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
