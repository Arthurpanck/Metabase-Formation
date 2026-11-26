const { mb } = require('./_commun.js');
const LOC = 'cdn.metabase.com/learn/images/guide-to-sharing/dashboard-subscription.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1393, hauteur: 860 });
  await page.goto(mb.url('/dashboard/12'));
  await mb.attendre(page, 3000);
  await page.getByTestId('dashboard-subscriptions-button').click();
  await mb.attendre(page, 1500);
  await page.getByText('Envoyez par e-mail').click();
  await mb.attendre(page, 1500);
  try { await page.locator('input[value="toutes les heures"]').click({ timeout: 4000 }); await page.waitForTimeout(500);
    const opts = await page.getByRole('option').allTextContents(); console.log(opts);
    await page.getByRole('option').nth(1).click(); await page.waitForTimeout(500); } catch (e) { console.log('pas de choix', e.message); }
  await page.mouse.move(700, 600);
  await page.waitForTimeout(500);
  const w = await page.getByTestId('parameter-widget').first().boundingBox();
  await mb.capturer(page, { x: 0, y: w.y - 14, width: 1393, height: 860 - (w.y - 14) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
