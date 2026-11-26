const { mb } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/chart-point-filter.png';
const S = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 1100 });
  await page.goto(mb.url('/dashboard/1'));
  await mb.attendre(page, 3000);
  const card = page.getByTestId('dashcard').filter({ hasText: 'Revenue and orders over time' }).first();
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const b = await card.boundingBox();
  console.log(b);
  await page.mouse.click(492, 776);
  await mb.attendre(page, 1000);
  await mb.capturer(page, { x: b.x - 14, y: b.y - 150, width: 1076, height: 483 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
