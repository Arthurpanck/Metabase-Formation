const { mb, reglages, zoneReglages } = require('./_commun.js');
const { tendance } = require('./_tendance.js');
const LOC = 'docs/latest/questions/images/trend-settings.png';
(async () => {
  const card = await tendance({ 'scalar.comparisons': [{ id: 'a', type: 'previousPeriod' }] });
  const { page, fermer } = await reglages(card.id, 'Affichage', { largeur: 1400, hauteur: 900, sansEntete: true });
  await page.getByTestId('chartsettings-sidebar').locator('.Icon-ellipsis').first().click(); await page.waitForTimeout(900);
  const pop = await page.locator('[data-position]').filter({ hasText: 'Style de séparateur' }).last().boundingBox();
  console.log(pop);
  await mb.capturer(page, { x: 0, y: 0, width: 1400, height: Math.max(600, pop.y + pop.height + 10) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
