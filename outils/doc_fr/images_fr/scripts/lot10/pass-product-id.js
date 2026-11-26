const { mb, ouvrirSur } = require('./u.js'); const D = require('./cd.json');
const LOC = 'cdn.metabase.com/learn/images/custom-destinations-choose-what-happens-when-people-click-on-charts-in-your-dashboard/pass-product-id.png';
const SP = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await ouvrirSur(`/dashboard/${D.overview}`, { largeur: 1200, hauteur: 800, ms: 4000 });
  await page.getByLabel('Modifier le tableau de bord').first().click(); await page.waitForTimeout(2000);
  await page.getByTestId('dashcard').first().hover(); await page.waitForTimeout(800);
  await page.getByLabel(/clic/i).first().click(); await page.waitForTimeout(1500);
  await page.getByText('Product ID', { exact: true }).last().click(); await page.waitForTimeout(1500);
  await page.getByText('Aller vers une destination personnalisée').click(); await page.waitForTimeout(800);
  await page.getByText('Tableau de bord', { exact: true }).last().click(); await page.waitForTimeout(1500);
  await page.screenshot({ path: SP + 'pp2.png' });
  await page.getByText('Formation lot 10', { exact: true }).last().click(); await page.waitForTimeout(1500);
  await page.getByText('Product Detail', { exact: true }).last().click(); await page.waitForTimeout(1500);
  const sel = page.getByRole('button', { name: 'Sélectionner' }).or(page.getByRole('button', { name: 'Choisir' }));
  if (await sel.count()) { await sel.first().click(); await page.waitForTimeout(1500); }
  await page.screenshot({ path: SP + 'pp3.png' });
  console.log(await page.locator('aside, [data-testid=sidebar-right]').last().innerText().catch(() => '?'));
  await page.getByText('ID', { exact: true }).filter({ visible: true }).last().click(); await page.waitForTimeout(1000);
  await page.locator('[data-position]').filter({ visible: true }).last().getByText('Product ID', { exact: true }).first().click(); await page.waitForTimeout(1200);
  await page.screenshot({ path: SP + 'pp4.png' });
  await page.mouse.move(300, 700); await page.waitForTimeout(400);
  await mb.capturer(page, { x: 600, y: 140, width: 600, height: 430 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
