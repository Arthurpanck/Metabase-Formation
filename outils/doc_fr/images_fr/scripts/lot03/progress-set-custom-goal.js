const { mb, carte, reglages, zoneReglages, COUNTIF_Q } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/progress-set-custom-goal.png';
(async () => {
  const card = await carte('Produits : cette année / l’an dernier (objectif)', 'progress', COUNTIF_Q, { 'progress.color': '#509EE3' });
  const { page, fermer } = await reglages(card.id, null, { largeur: 1200, hauteur: 520, sansEntete: true });
  const side = page.getByTestId('chartsettings-sidebar');
  await page.screenshot({ path: '/tmp/images_fr/lot03_explore.png' });
  const lb = await side.getByText('Objectif', { exact: true }).boundingBox();
  const clic = async () => { const ib = await side.locator('input').nth(2).boundingBox(); await page.mouse.click(ib.x + ib.width - 8, ib.y + ib.height / 2); await page.waitForTimeout(700); };
  await clic();
  await page.screenshot({ path: '/tmp/images_fr/lot03_explore.png' });
  await page.getByText('Nombre l’an dernier', { exact: true }).filter({ visible: true }).last().click(); await page.waitForTimeout(1200);
  await clic(); await page.mouse.move(lb.x + 100, lb.y + lb.height + 130); await page.waitForTimeout(400);
  await mb.capturer(page, await zoneReglages(page, 1200, 460), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
