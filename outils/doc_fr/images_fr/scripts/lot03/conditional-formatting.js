const { mb, carte, reglages, zoneReglages } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/conditional-formatting.png';
(async () => {
  const card = await carte('Produits (mise en forme conditionnelle)', 'table', { 'source-table': 3 },
    { 'table.column_formatting': [{ columns: ['PRICE'], type: 'single', operator: '>', value: 50, color: '#ED6E6E', highlight_row: true }] });
  const { page, fermer } = await reglages(card.id, null, { largeur: 1500, hauteur: 780, sansEntete: true });
  await page.getByRole('tab', { name: 'Mise en forme conditionnelle' }).click(); await page.waitForTimeout(700);
  await page.getByTestId('chartsettings-sidebar').getByText('Price', { exact: true }).first().click(); await page.waitForTimeout(800);
  await mb.capturer(page, await zoneReglages(page, 1480, 720), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
