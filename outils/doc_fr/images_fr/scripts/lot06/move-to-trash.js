const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/move-to-trash.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: 800 });
  await page.goto(mb.url('/dashboard/1'));
  await mb.attendre(page, 2500);
  if (await page.getByTestId('main-navbar-root').isVisible()) await page.getByTestId('sidebar-toggle').click();
  await mb.attendre(page);
  await page.getByLabel('Menu de déplacement, de corbeille, etc.').click().catch(async () => {
    const b = await page.getByTestId('dashboard-header').getByRole('button').all(); await b[b.length - 1].click(); });
  await page.waitForTimeout(600);
  const item = page.getByRole('menuitem', { name: /corbeille/ });
  await item.hover(); await page.waitForTimeout(400);
  const hdr = await page.getByTestId('dashboard-header').boundingBox();
  await mb.capturer(page, { x: 0, y: hdr.y, width: 1190, height: 390 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
