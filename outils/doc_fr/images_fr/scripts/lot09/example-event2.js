const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/example-event.png';
const SC = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 850 });
  await page.goto(mb.url(`/question/42`));
  await mb.attendre(page, 2000);
  await page.locator('[aria-label="calendar icon"]').click();
  await mb.attendre(page, 1000);
  await page.getByRole('checkbox').first().check();
  await mb.attendre(page, 1000);
  await page.mouse.click(1067, 153);
  await mb.attendre(page, 1500);
  await page.screenshot({ path: SC + 'ev.png' });
  if (process.argv[2]) {
    await page.mouse.move(+process.argv[2], +process.argv[3]); await page.waitForTimeout(800);
    await page.screenshot({ path: SC + 'ev2.png' });
    if (process.argv[4]) { await mb.capturer(page, { x: 20, y: 125, width: 1062, height: 600 }, LOC); console.log(mb.comparer(LOC)); }
  }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
