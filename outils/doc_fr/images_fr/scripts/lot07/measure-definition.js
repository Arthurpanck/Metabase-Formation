const { mb } = require('./_commun.js');
const LOC = 'docs/latest/data-modeling/semantic-layer/images/measure-definition.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1480, hauteur: 760 });
  await page.goto(mb.url('/data-studio/data/database/1/schema/1:/table/5/measures/1'));
  await mb.attendre(page, 2000);
  await page.getByText('Net Promoter Score', { exact: true }).nth(2).click();
  await mb.attendre(page, 1200);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/dbg.png' });
  const t = await page.getByText('Net Promoter Score', { exact: true }).nth(1).boundingBox(); console.log(t);
  await mb.capturer(page, { x: t.x - 50, y: t.y - 20, width: 1480 - (t.x - 50) - 40, height: 740 - (t.y - 20) }, LOC);
  console.log(page.url(), mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
