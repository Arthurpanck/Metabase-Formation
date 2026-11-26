const { mb, reglages, zoneReglages } = require('./_commun.js');
const { tendance } = require('./_tendance.js');
const LOC = 'docs/latest/questions/images/add-comparison.png';
(async () => {
  const card = await tendance({ 'scalar.comparisons': [{ id: 'a', type: 'previousValue' }, { id: 'b', type: 'periodsAgo', value: 12 }] });
  const { page, fermer } = await reglages(card.id, 'Données', { largeur: 1240, hauteur: 600, sansEntete: true });
  await page.screenshot({ path: '/tmp/images_fr/lot03_explore.png' });
  const side = page.getByTestId('chartsettings-sidebar');
  await side.getByText(/12 mois/).first().click(); await page.waitForTimeout(900);
  await mb.capturer(page, await zoneReglages(page, 1195, 516), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
