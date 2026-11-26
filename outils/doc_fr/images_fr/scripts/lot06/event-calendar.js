const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/event-calendar.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 790, hauteur: 600 });
  await page.goto(mb.url('/collection/root')); await mb.attendre(page, 1500);
  if (await page.getByTestId('main-navbar-root').isVisible()) await page.getByTestId('sidebar-toggle').click();
  await mb.attendre(page);
  const cal = page.locator('a[href$="/timelines"]').first();
  await cal.hover(); await page.waitForTimeout(800);
  const cap = await page.getByTestId('collection-caption').boundingBox();
  const men = await page.getByTestId('collection-menu').boundingBox();
  const tip = await page.getByRole('tooltip').boundingBox();
  console.log(await page.getByRole('tooltip').innerText());
  const x0 = cap.x - 30, y0 = cap.y - 25;
  await mb.capturer(page, { x: x0, y: y0, width: men.x + men.width + 40 - x0, height: tip.y + tip.height + 15 - y0 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
